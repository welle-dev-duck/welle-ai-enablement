import { spawnSync } from "node:child_process";
const pnpm = process.env.npm_execpath;
if (!pnpm)
  throw new Error(
    "Run this command through pnpm api:generate or pnpm api:check.",
  );
const check = process.argv.includes("--check") ? ["--check"] : [];
for (const args of [
  ["--filter", "backend", "build"],
  ["--filter", "backend", "api:export", ...check],
  ["--filter", "web", "api:generate", ...check],
]) {
  const executable = /\.(c?js|mjs)$/.test(pnpm) ? process.execPath : pnpm;
  const commandArgs = executable === process.execPath ? [pnpm, ...args] : args;
  const result = spawnSync(executable, commandArgs, {
    stdio: "inherit",
    env: process.env,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
