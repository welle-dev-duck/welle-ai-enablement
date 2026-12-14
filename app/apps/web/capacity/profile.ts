import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { z } from "zod";

const stage = z.object({
  seconds: z.number().int().min(1),
  arrivalsPerSecond: z.number().int().min(1),
  pdfs: z.number().int().min(0),
});

const profileSchema = z.object({
  host: z.string().min(1),
  postgres: z.string().min(1),
  redis: z.string().min(1),
  queueRouting: z.enum(["legacy", "split"]).default("split"),
  tenants: z.number().int().min(1),
  quotesPerTenant: z.number().int().min(1),
  linesPerQuote: z.number().int().min(1),
  directoryPerTenant: z.number().int().min(1),
  historyPerTenant: z.number().int().min(0),
  maxInFlight: z.number().int().min(1),
  timeoutMs: z.number().int().min(1000),
  fixtureTimeoutMs: z.number().int().min(1000).default(120_000),
  mix: z
    .array(z.enum(["list", "quote", "directory", "session", "write"]))
    .min(1),
  thresholds: z.object({
    maxErrorRate: z.number().min(0).max(1),
    maxDropRate: z.number().min(0).max(1),
    requestP95Ms: z.number().positive(),
    pdfP95Ms: z.number().positive(),
    maxRecoverySeconds: z.number().positive(),
  }),
  stages: z.object({
    baseline: stage,
    peak: stage,
    overload: stage,
    recovery: stage,
    sustained: stage,
  }),
});

export const smokeProfile = {
  host: "Local development smoke",
  postgres: "Disposable Compose PostgreSQL on loopback",
  redis: "Disposable Compose Redis on loopback",
  queueRouting: "split",
  tenants: 6,
  quotesPerTenant: 24,
  linesPerQuote: 12,
  directoryPerTenant: 6,
  historyPerTenant: 80,
  maxInFlight: 24,
  timeoutMs: 10_000,
  fixtureTimeoutMs: 120_000,
  mix: ["list", "quote", "directory", "session", "quote", "list", "write"],
  thresholds: {
    maxErrorRate: 0,
    maxDropRate: 0,
    requestP95Ms: 2000,
    pdfP95Ms: 5000,
    maxRecoverySeconds: 10,
  },
  stages: {
    baseline: { seconds: 2, arrivalsPerSecond: 4, pdfs: 0 },
    peak: { seconds: 3, arrivalsPerSecond: 8, pdfs: 1 },
    overload: { seconds: 3, arrivalsPerSecond: 20, pdfs: 2 },
    recovery: { seconds: 3, arrivalsPerSecond: 4, pdfs: 0 },
    sustained: { seconds: 4, arrivalsPerSecond: 8, pdfs: 1 },
  },
};

export function readCapacityProfile() {
  const file = process.env.CAPACITY_PROFILE;
  const input = file
    ? JSON.parse(readFileSync(resolve(file), "utf8"))
    : smokeProfile;
  return profileSchema.parse(input);
}
