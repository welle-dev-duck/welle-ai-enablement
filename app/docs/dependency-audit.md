# Dependency audit

Workspace CI publishes separate runtime and full-workspace JSON reports in the `dependency-audits` artifact. The runtime command fails CI for an unresolved high or critical production advisory. Review the full report for build and development tooling after each dependency change.

For a finding, record the advisory ID, affected package and dependency path, production or development exposure, resolution, and owner. If a fix needs a temporary exception, also record the rationale, expiry, and removal condition here. Keep exceptions scoped to one advisory.

There are no recorded exceptions.

The December 7, 2026 baseline recorded zero runtime advisories and 51 in the development dependency graph. Each finding has an affected path, fix status, and owner in the [baseline inventory](../.scratch/ci-dependency-maintenance/audit.md).

| Advisory | Dependency path | Exposure | Owner | Expiry | Removal condition |
| --- | --- | --- | --- | --- | --- |

The audit commands use the configured npm registry and require network access. [pnpm audit](https://pnpm.io/cli/audit)
