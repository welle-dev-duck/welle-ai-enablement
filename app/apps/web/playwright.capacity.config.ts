import { defineConfig } from "@playwright/test";
import { readCapacityProfile } from "./capacity/profile";
import browser from "./playwright.config";

const profile = readCapacityProfile();
const server = Array.isArray(browser.webServer) ? browser.webServer : [];

export default defineConfig({
  ...browser,
  testDir: "./capacity",
  outputDir: "capacity-results",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  projects: [{ name: "capacity" }],
  reporter: [["list"]],
  globalTimeout: 0,
  timeout: 0,
  webServer: server.map((entry, index) =>
    index === 0
      ? {
          ...entry,
          env: {
            ...entry.env,
            E2E_CAPACITY: "1",
            E2E_QUEUE_ROUTING: profile.queueRouting,
            E2E_QUOTES_PER_TENANT: String(profile.quotesPerTenant),
            E2E_LINES_PER_QUOTE: String(profile.linesPerQuote),
            E2E_DIRECTORY_PER_TENANT: String(profile.directoryPerTenant),
            E2E_HISTORY_PER_TENANT: String(profile.historyPerTenant),
          },
        }
      : entry,
  ),
});
