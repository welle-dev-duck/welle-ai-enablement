const fs = require("node:fs"),
  path = require("node:path"),
  ts = require("../apps/web/node_modules/typescript");
const root = path.resolve(__dirname, "../apps/web/src"),
  messages = require("../apps/web/messages/hu.json");
const failures = [];
let checks = 0;
function known(key) {
  let current = messages;
  for (const part of key.split(".")) current = current?.[part];
  return typeof current === "string";
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "generated") walk(file);
      continue;
    }
    if (!/\.tsx?$/.test(file) || file.endsWith(".spec.ts")) continue;
    const content = fs.readFileSync(file, "utf8"),
      ast = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true),
      names = new Set();
    function find(node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) {
        let init = node.initializer;
        if (init && ts.isAwaitExpression(init)) init = init.expression;
        if (
          init &&
          ts.isCallExpression(init) &&
          ts.isIdentifier(init.expression) &&
          ["useT", "getT"].includes(init.expression.text)
        )
          names.add(node.name.text);
      }
      ts.forEachChild(node, find);
    }
    find(ast);
    function visit(node) {
      if (ts.isCallExpression(node)) {
        const expression = node.expression;
        const name = ts.isIdentifier(expression)
          ? expression.text
          : ts.isPropertyAccessExpression(expression) &&
              expression.name.text === "dynamic" &&
              ts.isIdentifier(expression.expression)
            ? expression.expression.text
            : null;
        if (
          name &&
          names.has(name) &&
          node.arguments[0] &&
          ts.isStringLiteral(node.arguments[0])
        ) {
          checks++;
          if (!known(node.arguments[0].text))
            failures.push(
              `${path.relative(root, file)}: unknown/non-semantic key ${node.arguments[0].text}`,
            );
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(ast);
  }
}
walk(root);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else console.log(`Verified ${checks} direct semantic translation keys.`);
