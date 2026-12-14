import { mkdir, readFile, writeFile, rename, rm } from "node:fs/promises";
import openapiTS, { astToString } from "openapi-typescript";
import { format } from "prettier";
import { generateZod } from './generate-zod.mjs';
const target = new URL("../src/generated/api.interface.ts", import.meta.url);
const schema = new URL("../../backend/openapi.json", import.meta.url);
const ast = await openapiTS(schema, {
  alphabetize: true,
  defaultNonNullable: false,
});
const content = await format(
  "/** Generated from apps/backend/openapi.json. Run pnpm api:generate; do not edit. */\n" +
    astToString(ast),
  { parser: "typescript" },
);
if (process.argv.includes("--check")) {
  if (
    (await readFile(target, "utf8").catch(() => null))?.replace(
      /\r\n/g,
      "\n",
    ) !== content
  )
    throw new Error("Browser API types are stale. Run pnpm api:generate.");
} else {
  await mkdir(new URL("../src/generated/", import.meta.url), {
    recursive: true,
  });
  // Publish a complete artifact; a reader must never observe a truncated file.
  const temporary = new URL(
    "../src/generated/.api.interface.ts.tmp",
    import.meta.url,
  );
  try {
    await writeFile(temporary, content);
    await rename(temporary, target);
  } finally {
    await rm(temporary, { force: true });
  }
}
console.log(
  "Browser wire types " +
    (process.argv.includes("--check") ? "verified" : "generated") +
    ".",
);
await generateZod(schema, process.argv.includes('--check'));
