import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { format } from "prettier";

// Generate validation from the very same exported OpenAPI contract as wire types.
// Unsupported schemas fail generation rather than silently accepting bad input.
export async function generateZod(schemaUrl, check = false) {
  const document = JSON.parse(await readFile(schemaUrl, "utf8"));
  const schemas = document.components?.schemas || {};
  const exported = new Set(),
    visiting = new Set(),
    declarations = [];
  const refName = (ref) => {
    if (!ref.startsWith("#/components/schemas/"))
      throw Error("External schema references are not supported: " + ref);
    const name = ref.split("/").at(-1);
    if (!/^[A-Za-z_$][\w$]*$/.test(name) || !schemas[name])
      throw Error("Invalid schema reference: " + ref);
    return name;
  };
  function render(s) {
    if (s.$ref) {
      const name = refName(s.$ref);
      emit(name);
      return name + "Schema";
    }
    if (s.readOnly) return "z.unknown()";
    let result;
    if (s.enum)
      result = s.enum.length
        ? "z.union([" +
          s.enum.map((v) => "z.literal(" + JSON.stringify(v) + ")").join(",") +
          "])"
        : "z.never()";
    else if (s.oneOf || s.anyOf) {
      const variants = (s.oneOf || s.anyOf).map(render);
      result =
        variants.length === 1
          ? variants[0]
          : "z.union([" + variants.join(",") + "])";
    } else if (s.allOf) {
      const entries = s.allOf.map(render);
      result = entries.reduce((a, b) => `z.intersection(${a},${b})`);
    } else if (Array.isArray(s.type)) {
      result =
        "z.union([" +
        s.type
          .map((type) => render({ ...s, type, nullable: false }))
          .join(",") +
        "])";
    } else if (s.type === "null") result = "z.null()";
    else if (s.type === "object" || s.properties) {
      const required = new Set(s.required || []);
      const fields = Object.entries(s.properties || {})
        .filter(([, v]) => !v.readOnly)
        .map(
          ([key, value]) =>
            JSON.stringify(key) +
            ":" +
            render(value) +
            (required.has(key) ? "" : ".optional()"),
        );
      result = "z.object({" + fields.join(",") + "})";
      if (s.additionalProperties && typeof s.additionalProperties === "object")
        result += ".catchall(" + render(s.additionalProperties) + ")";
      else if (s.additionalProperties === true)
        result += ".catchall(z.unknown())";
      else if (s.additionalProperties === false) result += ".strict()";
    } else if (s.type === "array") {
      if (!s.items) throw Error("Array schema has no items");
      result = "z.array(" + render(s.items) + ")";
      if (s.minItems !== undefined) result += ".min(" + s.minItems + ")";
      if (s.maxItems !== undefined) result += ".max(" + s.maxItems + ")";
    } else if (s.type === "string") {
      result = "z.string()";
      if (s.minLength !== undefined) result += ".min(" + s.minLength + ")";
      if (s.maxLength !== undefined) result += ".max(" + s.maxLength + ")";
      if (s.pattern)
        result += ".regex(new RegExp(" + JSON.stringify(s.pattern) + "))";
      if (s.format === "email") result += ".email()";
      if (s.format === "uuid") result += ".uuid()";
      if (s.format === "date-time") result += ".datetime({offset:true})";
    } else if (s.type === "integer" || s.type === "number") {
      result = "z.number()";
      if (s.type === "integer") result += ".int()";
      if (s.minimum !== undefined)
        result += (s.exclusiveMinimum ? ".gt(" : ".min(") + s.minimum + ")";
      if (s.maximum !== undefined)
        result += (s.exclusiveMaximum ? ".lt(" : ".max(") + s.maximum + ")";
      if (s.multipleOf !== undefined) result += ".multipleOf(" + s.multipleOf + ")";
    } else if (s.type === "boolean") result = "z.boolean()";
    else if (
      !s.type &&
      !Object.keys(s).some(
        (key) =>
          !["description", "example", "title", "default", "nullable"].includes(
            key,
          ),
      )
    )
      result = "z.unknown()";
    else throw Error("Unsupported OpenAPI schema: " + JSON.stringify(s));
    return result + (s.nullable ? ".nullable()" : "");
  }
  function emit(name) {
    if (exported.has(name)) return;
    if (visiting.has(name))
      throw Error(
        "Recursive schema requires an explicit generation strategy: " + name,
      );
    visiting.add(name);
    const expression = render(schemas[name]);
    declarations.push(`export const ${name}Schema = ${expression};`);
    visiting.delete(name);
    exported.add(name);
  }
  Object.keys(schemas).sort().forEach(emit);
  const content = await format(
    '/** Generated from backend OpenAPI; run pnpm api:generate. */\nimport {z} from "zod";\n' +
      declarations.join("\n"),
    { parser: "typescript" },
  );
  const target = new URL("../src/generated/api.schemas.ts", import.meta.url);
  if (check) {
    if (
      (await readFile(target, "utf8").catch(() => null))?.replaceAll(
        "\r\n",
        "\n",
      ) !== content
    )
      throw Error("Browser Zod schemas are stale. Run pnpm api:generate.");
  } else {
    const temporary = new URL(
      "../src/generated/.api.schemas.ts.tmp",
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
    "Browser Zod validators " + (check ? "verified" : "generated") + ".",
  );
}
