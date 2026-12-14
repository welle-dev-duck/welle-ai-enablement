const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} = require("node:fs");
const { tmpdir } = require("node:os");
const { dirname, join, relative } = require("node:path");
const { test } = require("node:test");

function audit(context, sources) {
  const tmp = realpathSync(tmpdir());
  const root = mkdtempSync(join(tmp, "module-ownership-"));
  context.after(() => {
    assert.match(
      relative(tmp, realpathSync(root)),
      /^module-ownership-[a-zA-Z0-9]+$/,
    );
    rmSync(root, { force: true, recursive: true });
  });
  mkdirSync(join(root, "apps/web/src"), { recursive: true });
  const entries = {
    "api/projects/models/project.schema.ts":
      'export const project = pgTable("project", {});',
    "database/models/index.ts":
      'export { project } from "../../api/projects/models/project.schema.js";',
    ...sources,
  };
  for (const [file, contents] of Object.entries(entries)) {
    const target = join(root, "apps/backend/src", file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, contents);
  }
  const result = spawnSync(
    process.execPath,
    [join(__dirname, "audit-architecture.cjs"), "--root", root],
    { encoding: "utf8" },
  );
  assert.equal(result.error, undefined);
  return { status: result.status, ...JSON.parse(result.stdout) };
}

test("accepts owner operations and foreign keys declared in an owned schema", (context) => {
  const result = audit(context, {
    "api/quotes/models/quote.schema.ts":
      'import { project } from "../../projects/models/project.schema.js"; export const quote = pgTable("quote", { projectId: text().references(() => project.id) });',
    "api/projects/repositories/project.repository.ts":
      'import { project } from "../models/project.schema.js"; export const list = (db) => db.select().from(project);',
    "api/projects/services/projects.service.ts":
      'import { list } from "../repositories/project.repository.js"; export const projects = (db) => list(db);',
    "api/quotes/workspace.ts":
      'import { projects } from "../projects/services/projects.service.js"; export const references = (db) => projects(db);',
  });
  assert.equal(result.status, 0);
});

test("enforces repository ownership and injection", (context) => {
  const result = audit(context, {
    "api/projects/repositories/project.repository.ts":
      'import { InjectDrizzle } from "@nestjs/drizzle"; export const adapter = InjectDrizzle;',
    "api/projects/services/projects.service.ts":
      'import { InjectDrizzle } from "@nestjs/drizzle"; export const direct = InjectDrizzle;',
    "api/quotes/services/quotes.service.ts":
      'import { adapter } from "../../projects/repositories/project.repository.js"; export const direct = adapter;',
    "api/quotes/services/quote-commands.service.ts":
      "export const direct = (tx) => tx.query.quote.findFirst();",
  });
  assert.equal(result.status, 1);
  assert.deepEqual(result.findings.map(({ rule }) => rule).sort(), [
    "persistence-layer",
    "persistence-layer",
    "private-repository",
  ]);
});

test("rejects runtime imports and queries that bypass table owners", (context) => {
  const result = audit(context, {
    "api/quotes/direct.ts":
      'import { project } from "../projects/models/project.schema.js"; export const read = (db) => db.select().from(project);',
    "api/quotes/barrel.ts":
      'import * as schema from "../../database/models/index.js"; export const read = (db) => db.select().from(schema.project);',
    "api/quotes/relational.ts":
      'export const read = (db) => db.query["project"].findFirst();',
    "api/quotes/sql.ts":
      'export const read = (db) => db.execute(sql`select id from public."project"`);',
    "api/quotes/execute.ts":
      "export const read = (db) => db.execute('select id from \"project\"');",
    "api/quotes/raw.ts":
      "export const read = (db) => db.execute(sql.raw('select id from project'));",
    "api/quotes/models/quote.schema.ts":
      'import { project } from "../../projects/models/project.schema.js"; export const quote = pgTable("quote", {}); export const read = (db) => db.select().from(project);',
  });
  assert.equal(result.status, 1);
  assert.deepEqual(
    result.findings.map(({ file }) => file.split("/").at(-1)).sort(),
    [
      "barrel.ts",
      "direct.ts",
      "execute.ts",
      "quote.schema.ts",
      "raw.ts",
      "relational.ts",
      "sql.ts",
    ],
  );
});

test("rejects cycles between feature imports", (context) => {
  const result = audit(context, {
    "api/quotes/feature.ts": 'import "../projects/feature.js";',
    "api/projects/feature.ts": 'import "../quotes/feature.js";',
  });
  assert.equal(result.status, 1);
  assert.equal(result.runtimeImportCycles.length, 1);
});
