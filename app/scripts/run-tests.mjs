import { randomUUIDv7 } from "node:crypto";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
const pnpm = process.env.npm_execpath;
if (!pnpm)
  throw new Error("Run through pnpm test:api, test:e2e or test:capacity.");
const browser = process.argv.includes("--browser");
const capacity = process.argv.includes("--capacity");
const args = process.argv
  .slice(2)
  .filter((arg) => arg !== "--browser" && arg !== "--capacity");
const env = {
  ...process.env,
  NODE_ENV: "test",
  E2E_RUN_ID: randomUUIDv7(),
  E2E_CONTROL_TOKEN: randomUUIDv7(),
};
if (capacity && env.CAPACITY_PROFILE)
  env.CAPACITY_PROFILE = resolve(env.CAPACITY_PROFILE);
if (capacity) env.E2E_CAPACITY_STARTED_AT = String(Date.now());
else delete env.CAPACITY_REDIS_URL;
// Playwright sets FORCE_COLOR; do not pass a conflicting inherited NO_COLOR.
delete env.NO_COLOR;
const executable = /\.(c?js|mjs)$/.test(pnpm) ? process.execPath : pnpm;
const prefix = executable === process.execPath ? [pnpm] : [];
let child;
let interrupted = false;
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    interrupted = true;
    if (child) {
      if (process.platform === "win32")
        spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
          windowsHide: true,
          stdio: "ignore",
        });
      else child.kill("SIGTERM");
    }
  });
async function run(args) {
  return await new Promise((resolve, reject) => {
    child = spawn(executable, [...prefix, ...args], {
      stdio: "inherit",
      env,
      windowsHide: true,
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      child = undefined;
      resolve(code ?? 1);
    });
  });
}
let status = 1;
let harnessBuilt = false;
console.log(
  `Test run: ${env.E2E_RUN_ID}. Development databases and storage are never reset.`,
);
try {
  status = await run(["--filter", "backend", "build"]);
  if (status === 0 && !interrupted) {
    status = await run(["--filter", "backend", "test:harness:build"]);
    harnessBuilt = status === 0;
  }
  if (status === 0 && !interrupted)
    status = await run(
      browser || capacity
        ? [
            "--filter",
            "web",
            "exec",
            "playwright",
            "test",
            ...(capacity ? ["--config", "playwright.capacity.config.ts"] : []),
            ...args,
          ]
        : ["--filter", "backend", "test:e2e", ...args],
    );
} finally {
  const cleanup = harnessBuilt
    ? await run([
        "--filter",
        "backend",
        "exec",
        "node",
        ".test-harness/test/cleanup-run.js",
      ])
    : 0;
  if (cleanup !== 0) status = cleanup;
}
process.exitCode = interrupted ? 130 : status;
