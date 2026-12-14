const fs = require("node:fs"),
  path = require("node:path"),
  ts = require("../apps/backend/node_modules/typescript");
const args = process.argv.slice(2);
const fixture = args[0] === "--root";
const reportFile = fixture ? undefined : args[0];
const root = fixture ? path.resolve(args[1]) : path.resolve(__dirname, ".."),
  files = new Map(),
  findings = [];
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) walk(full);
    else if (/\.(ts|tsx)$/.test(full) && !/\.(spec|test)\./.test(full)) {
      const file = path.relative(root, full).replaceAll("\\", "/"),
        source = fs.readFileSync(full, "utf8");
      files.set(file, {
        file,
        source,
        ast: ts.createSourceFile(full, source, ts.ScriptTarget.Latest, true),
        imports: [],
        lines: source.split("\n").length,
        client: /^["']use client["']/.test(source),
      });
    }
  }
}
["apps/backend/src", "apps/web/src"].forEach((r) => walk(path.join(root, r)));
function resolve(file, spec) {
  const b = spec.startsWith("@/")
    ? "apps/web/src/" + spec.slice(2)
    : spec.startsWith(".")
      ? path.posix.normalize(path.posix.join(path.posix.dirname(file), spec))
      : null;
  if (!b) return null;
  const s = b.replace(/\.js$/, "");
  return (
    [s, s + ".ts", s + ".tsx", s + "/index.ts", s + "/index.tsx"].find((f) =>
      files.has(f),
    ) ?? null
  );
}
function flag(rule, e, n, message) {
  findings.push({
    rule,
    file: e.file,
    line: e.ast.getLineAndCharacterOfPosition(n.getStart()).line + 1,
    message,
  });
}

const backend = "apps/backend/src/";
const ownerModels = new Map();
const tableOwners = new Map();
const databaseNames = new Map();
const schemaRegistry = `${backend}database/models/index.ts`;
const schemaComposition = `${backend}app.module.ts`;

for (const e of files.values()) {
  if (!e.file.startsWith(backend)) continue;
  for (const statement of e.ast.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const call = declaration.initializer;
      if (
        !call ||
        !ts.isCallExpression(call) ||
        call.expression.getText() !== "pgTable"
      )
        continue;
      const owner = e.file.match(/^(.+)\/models\/[^/]+\.schema\.ts$/)?.[1];
      const name = call.arguments[0];
      if (
        !owner ||
        owner === `${backend}database` ||
        !name ||
        !ts.isStringLiteral(name) ||
        !ts.isIdentifier(declaration.name)
      ) {
        flag(
          "table-owner",
          e,
          declaration,
          "Declare each PostgreSQL table under its owning module's models folder",
        );
        continue;
      }
      if (
        databaseNames.has(name.text) ||
        tableOwners.has(declaration.name.text)
      ) {
        flag(
          "table-owner",
          e,
          declaration,
          `Declare a single model for ${name.text}`,
        );
        continue;
      }
      ownerModels.set(e.file, owner);
      tableOwners.set(declaration.name.text, owner);
      databaseNames.set(name.text, owner);
    }
  }
}

function isOwner(e, owner) {
  return e.file.startsWith(owner + "/");
}

function checkTableUse(e, node, table, owner) {
  if (owner && !isOwner(e, owner))
    flag(
      "foreign-table-access",
      e,
      node,
      `Use the public operation from ${owner.slice(backend.length)} for ${table}`,
    );
}

function relationalTable(node) {
  if (
    ts.isPropertyAccessExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === "query"
  )
    return node.name.text;
  if (
    ts.isElementAccessExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === "query" &&
    ts.isStringLiteral(node.argumentExpression)
  )
    return node.argumentExpression.text;
}

function checkSql(e, node, source) {
  for (const [, name] of source.matchAll(
    /\b(?:from|join|update|into|truncate(?:\s+table)?)\s+(?:(?:"public"|public)\.)?"?([a-z][a-z0-9_]*)"?/gi,
  ))
    checkTableUse(e, node, name, databaseNames.get(name.toLowerCase()));
}

function checkRuntimeTableAccess(e, node) {
  const table = relationalTable(node);
  if (table) checkTableUse(e, node, table, tableOwners.get(table));
  if (
    ts.isElementAccessExpression(node) &&
    ts.isPropertyAccessExpression(node.expression) &&
    node.expression.name.text === "query" &&
    !ts.isStringLiteral(node.argumentExpression)
  )
    flag(
      "dynamic-table-access",
      e,
      node,
      "Use a named relational query for an owned table",
    );
  if (
    ts.isVariableDeclaration(node) &&
    ts.isObjectBindingPattern(node.name) &&
    node.initializer &&
    ts.isPropertyAccessExpression(node.initializer) &&
    node.initializer.name.text === "query"
  ) {
    for (const binding of node.name.elements) {
      const name = binding.propertyName ?? binding.name;
      if (ts.isIdentifier(name) || ts.isStringLiteral(name))
        checkTableUse(e, binding, name.text, tableOwners.get(name.text));
    }
  }
  if (ts.isTaggedTemplateExpression(node)) {
    const tag = node.tag.getText();
    if (/^(?:\w+\.)?sql$/.test(tag)) {
      const template = node.template;
      const chunks = ts.isTemplateExpression(template)
        ? [
            template.head.text,
            ...template.templateSpans.map((span) => span.literal.text),
          ]
        : [template.text];
      for (const chunk of chunks) checkSql(e, node, chunk);
    }
  }
  if (
    ts.isCallExpression(node) &&
    ts.isPropertyAccessExpression(node.expression)
  ) {
    const raw =
      node.expression.name.text === "raw" &&
      node.expression.expression.getText() === "sql";
    const argument = node.arguments[0];
    if (
      (raw || node.expression.name.text === "execute") &&
      argument &&
      ts.isStringLiteralLike(argument)
    )
      checkSql(e, node, argument.text);
    else if (raw)
      flag(
        "dynamic-table-access",
        e,
        node,
        "Use parameterized SQL for runtime values",
      );
  }
}

for (const e of files.values()) {
  const checkRuntimeOwnership =
    e.file.startsWith(backend) &&
    !ownerModels.has(e.file) &&
    e.file !== schemaRegistry &&
    e.file !== schemaComposition;
  const consumesRepositories =
    e.file.startsWith(backend) &&
    /(?:\.service\.ts$|\/(?:controllers|guards|hooks|processors)\/)/.test(
      e.file,
    );
  function dependency(node, specifier, typeOnly) {
    const target = resolve(e.file, specifier);
    e.imports.push({ specifier, target, typeOnly });
    if (!checkRuntimeOwnership || typeOnly) return;
    const repositoryOwner = target?.match(
      /^(apps\/backend\/src\/.+)\/repositories\//,
    )?.[1];
    if (repositoryOwner && !isOwner(e, repositoryOwner))
      flag(
        "private-repository",
        e,
        node,
        "Use the feature's public operation to access data owned by another feature",
      );
    if (
      consumesRepositories &&
      (/^(?:@nestjs\/drizzle|drizzle-orm(?:\/.*)?)$/.test(specifier) ||
        ownerModels.has(target))
    )
      flag(
        "persistence-layer",
        e,
        node,
        "Inject the owning repository for database access",
      );
    if (target === schemaRegistry)
      flag(
        "schema-registry-runtime",
        e,
        node,
        "Use the feature's own model or import a public owner operation",
      );
    checkTableUse(
      e,
      node,
      path.posix.basename(target ?? ""),
      ownerModels.get(target),
    );
  }
  const featureRoot = e.file.match(/^apps\/backend\/src\/api\/[^/]+\//)?.[0];
  if (featureRoot) {
    const role = path.posix
      .basename(e.file)
      .match(
        /\.(controller|service|repository|guard|decorator|processor|interceptor|middleware|pipe|filter)\.ts$/,
      )?.[1];
    const folders = {
      controller: "controllers",
      service: "services",
      repository: "repositories",
      guard: "guards",
      decorator: "decorators",
      processor: "processors",
      interceptor: "interceptors",
      middleware: "middlewares",
      pipe: "pipes",
      filter: "filters",
    };
    if (
      role &&
      folders[role] &&
      path.posix.basename(path.posix.dirname(e.file)) !== folders[role]
    )
      flag(
        "api-role-folder",
        e,
        e.ast,
        `Place ${role} files in ${folders[role]}/`,
      );
    if (role === "controller" || role === "service" || role === "repository") {
      const owner = path.posix.relative(
        featureRoot.slice(0, -1),
        path.posix.dirname(e.file),
      );
      const expected = new RegExp(`^(?:modules/[^/]+/)*${folders[role]}$`);
      if (!expected.test(owner))
        flag(
          "api-feature-layout",
          e,
          e.ast,
          `Place ${role} files in the owning feature's ${folders[role]}/ folder`,
        );
    }
  }
  for (const n of e.ast.statements) {
    if (
      ownerModels.has(e.file) &&
      !ts.isImportDeclaration(n) &&
      !(
        ts.isVariableStatement(n) &&
        n.declarationList.declarations.every(
          ({ initializer }) =>
            initializer &&
            ts.isCallExpression(initializer) &&
            ["pgTable", "relations"].includes(initializer.expression.getText()),
        )
      )
    )
      flag(
        "schema-declarations-only",
        e,
        n,
        "Put executable queries in an owner operation outside the schema file",
      );
    if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
      const c = n.importClause,
        typeOnly =
          c?.isTypeOnly ||
          (c?.namedBindings &&
            ts.isNamedImports(c.namedBindings) &&
            !c.name &&
            c.namedBindings.elements.length > 0 &&
            c.namedBindings.elements.every((i) => i.isTypeOnly));
      dependency(n, n.moduleSpecifier.text, !!typeOnly);
    }
    if (
      ts.isExportDeclaration(n) &&
      n.moduleSpecifier &&
      ts.isStringLiteral(n.moduleSpecifier)
    ) {
      const typeOnly =
        n.isTypeOnly ||
        (n.exportClause &&
          ts.isNamedExports(n.exportClause) &&
          n.exportClause.elements.length > 0 &&
          n.exportClause.elements.every((item) => item.isTypeOnly));
      dependency(n, n.moduleSpecifier.text, !!typeOnly);
    }
    if (ts.isInterfaceDeclaration(n) && !e.file.endsWith(".interface.ts"))
      flag("interface-location", e, n, "Interfaces belong in *.interface.ts");
    if (e.file.startsWith("apps/backend/")) {
      if (ts.isTypeAliasDeclaration(n) && !e.file.endsWith(".types.ts"))
        flag("domain-type-location", e, n, "Domain types belong in *.types.ts");
    }
    if (ts.isEnumDeclaration(n))
      flag("enum", e, n, "Prefer as const domain values");
  }
  function visitSyntax(n) {
    if (
      consumesRepositories &&
      ts.isCallExpression(n) &&
      ts.isPropertyAccessExpression(n.expression) &&
      /^(?:select|insert|update|delete|execute|transaction|findFirst|findMany)$/.test(
        n.expression.name.text,
      ) &&
      /^(?:this\.)?(?:db|database|tx|transaction)(?:\.query\.\w+)?$/.test(
        n.expression.expression.getText(),
      )
    )
      flag(
        "persistence-layer",
        e,
        n,
        "Pass the transaction to the owning repository for database access",
      );
    if (
      ts.isCallExpression(n) &&
      n.expression.kind === ts.SyntaxKind.ImportKeyword &&
      n.arguments[0] &&
      ts.isStringLiteral(n.arguments[0])
    )
      dependency(n, n.arguments[0].text, false);
    if (checkRuntimeOwnership || ownerModels.has(e.file))
      checkRuntimeTableAccess(e, n);
    if (
      ts.isNewExpression(n) &&
      ts.isIdentifier(n.expression) &&
      /Service$/.test(n.expression.text) &&
      e.file.startsWith("apps/backend/")
    )
      flag(
        "manual-provider",
        e,
        n,
        "Provider instantiated outside DI: " + n.expression.text,
      );
    if (
      ts.isCallExpression(n) &&
      ((ts.isIdentifier(n.expression) && n.expression.text === "randomUUID") ||
        (ts.isPropertyAccessExpression(n.expression) &&
          n.expression.name.text === "randomUUID"))
    )
      flag(
        "uuid",
        e,
        n,
        "Generated entity IDs must use node:crypto randomUUIDv7",
      );
    ts.forEachChild(n, visitSyntax);
  }
  visitSyntax(e.ast);
}
const seen = new Set();
function client(file, chain = []) {
  if (seen.has(file)) return;
  seen.add(file);
  const e = files.get(file);
  if (!e) return;
  if (/^["']use server["']/.test(e.source)) return;
  if (
    /import ["']server-only["']/.test(e.source) ||
    /\/server\//.test(file) ||
    file === "apps/web/src/i18n/server.ts"
  )
    findings.push({
      rule: "client-server-import",
      file,
      line: 1,
      message: "Client reaches server module",
      chain,
    });
  for (const i of e.imports.filter((i) => !i.typeOnly)) {
    if (
      i.specifier.startsWith("node:") ||
      ["next/headers", "next-intl/server"].includes(i.specifier)
    )
      findings.push({
        rule: "client-server-import",
        file,
        line: 1,
        message: "Client reaches " + i.specifier,
        chain,
      });
    if (i.target) client(i.target, [...chain, file]);
  }
}
for (const e of files.values()) if (e.client) client(e.file);
for (const e of files.values()) {
  if (e.file.startsWith("apps/backend/") && e.file.includes("/dtos/"))
    for (const i of e.imports)
      if (i.target?.endsWith(".service.ts"))
        findings.push({
          rule: "dto-service-import",
          file: e.file,
          line: 1,
          message: "DTO contracts must not depend on service implementations",
        });
  if (e.file.startsWith("apps/backend/") && e.file.endsWith(".controller.ts"))
    for (const i of e.imports)
      if (
        i.specifier === "drizzle-orm" ||
        i.specifier.startsWith("drizzle-orm/")
      )
        findings.push({
          rule: "controller-persistence",
          file: e.file,
          line: 1,
          message: "Persistence belongs behind an injected provider",
        });
  if (e.file.includes("/shared/"))
    for (const i of e.imports.filter((i) => !i.typeOnly))
      if (
        i.specifier.startsWith("@phosphor-icons/") ||
        i.specifier === "lucide-react" ||
        i.specifier === "react"
      )
        findings.push({
          rule: "shared-ui-runtime",
          file: e.file,
          line: 1,
          message:
            "Shared contracts must not import runtime UI components: " +
            i.specifier,
        });
}
for (const e of files.values())
  if (e.file.includes("/shared/"))
    for (const i of e.imports.filter(
      (i) => !i.typeOnly && i.target && /\/(client|server)\//.test(i.target),
    ))
      findings.push({
        rule: "shared-boundary",
        file: e.file,
        line: 1,
        message: "Shared imports " + i.target,
      });
let next = 0;
const stack = [],
  indices = new Map(),
  low = new Map(),
  active = new Set(),
  cycles = [];
function visit(file) {
  indices.set(file, next);
  low.set(file, next++);
  stack.push(file);
  active.add(file);
  for (const i of files
    .get(file)
    .imports.filter((i) => !i.typeOnly && i.target)) {
    if (!indices.has(i.target)) {
      visit(i.target);
      low.set(file, Math.min(low.get(file), low.get(i.target)));
    } else if (active.has(i.target))
      low.set(file, Math.min(low.get(file), indices.get(i.target)));
  }
  if (low.get(file) === indices.get(file)) {
    const group = [];
    let item;
    do {
      item = stack.pop();
      active.delete(item);
      group.push(item);
    } while (item !== file);
    if (group.length > 1) cycles.push(group);
  }
}
for (const f of files.keys()) if (!indices.has(f)) visit(f);
const result = {
  generatedAt: new Date().toISOString(),
  method: "TypeScript AST static audit; no runtime/tests",
  counts: ["apps/backend/src", "apps/web/src"].map((r) => ({
    root: r,
    files: [...files.values()].filter((e) => e.file.startsWith(r)).length,
    lines: [...files.values()]
      .filter((e) => e.file.startsWith(r))
      .reduce((n, e) => n + e.lines, 0),
  })),
  clientRoots: [...files.values()].filter((e) => e.client).length,
  clientReachable: seen.size,
  findings,
  runtimeImportCycles: cycles,
  largestFiles: [...files.values()]
    .sort((a, b) => b.lines - a.lines)
    .slice(0, 20)
    .map((e) => ({ file: e.file, lines: e.lines })),
  files: [...files.keys()],
};
if (reportFile) {
  fs.mkdirSync(path.dirname(reportFile), { recursive: true });
  fs.writeFileSync(reportFile, JSON.stringify(result, null, 2) + "\n");
}
console.log(
  JSON.stringify(
    {
      ...result,
      files: undefined,
      largestFiles: result.largestFiles.slice(0, 5),
    },
    null,
    2,
  ),
);

process.exitCode = findings.length || cycles.length ? 1 : 0;
