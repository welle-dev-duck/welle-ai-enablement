import { defineConfig, devices } from "@playwright/test";
import { randomUUIDv7 } from "node:crypto";
process.env.E2E_CONTROL_TOKEN ??= randomUUIDv7();
process.env.E2E_RUN_ID ??= randomUUIDv7();
const environment = {
  ...process.env,
  E2E_BUILD: "1",
  WEB_URL: "http://localhost:4301",
  NODE_ENV: "test",
  BACKEND_URL: "http://127.0.0.1:4300/api",
};
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  workers: 2,
  retries: process.env.CI ? 1 : 0,
  timeout: 45000,
  globalTimeout: 10 * 60 * 1000,
  expect: { timeout: 10000 },
  outputDir: "test-results",
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    ["junit", { outputFile: "test-results/results.xml" }],
  ],
  globalTeardown: "./e2e/global-teardown.ts",
  use: {
    baseURL: "http://127.0.0.1:4301",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 7"] },
      testMatch: "**/*responsive.spec.ts",
    },
  ],
  webServer: [
    {
      command:
        "pnpm --filter backend exec node .test-harness/test/browser-server.js",
      cwd: "../..",
      url: "http://127.0.0.1:4300/api/auth/ok",
      reuseExistingServer: false,
      timeout: 90000,
      env: environment,
      gracefulShutdown: { signal: "SIGTERM", timeout: 15000 },
    },
    {
      command:
        "pnpm exec next build && pnpm exec next start -p 4301 -H 127.0.0.1",
      url: "http://127.0.0.1:4301",
      reuseExistingServer: false,
      timeout: 180000,
      env: { ...environment, NODE_ENV: "production" },
      gracefulShutdown: { signal: "SIGTERM", timeout: 15000 },
    },
  ],
});
