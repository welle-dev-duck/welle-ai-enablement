import { readFileSync } from "node:fs";

const [file, status, scope] = process.argv.slice(2);
const { advisories, metadata } = JSON.parse(readFileSync(file, "utf8"));
const counts = metadata?.vulnerabilities;
const severities = ["info", "low", "moderate", "high", "critical"];
if (
  !advisories ||
  typeof advisories !== "object" ||
  !severities.every(
    (severity) => Number.isInteger(counts?.[severity]) && counts[severity] >= 0,
  )
) {
  throw new Error("pnpm audit did not return a usable advisory report.");
}

const advisoryExit =
  status === "1" &&
  ["low", "moderate", "high", "critical"].some(
    (severity) => counts[severity] > 0,
  );
if (status !== "0" && !(scope === "workspace" && advisoryExit)) {
  process.exitCode = 1;
}
if (scope === "runtime" && counts.high + counts.critical > 0) {
  process.exitCode = 1;
}
