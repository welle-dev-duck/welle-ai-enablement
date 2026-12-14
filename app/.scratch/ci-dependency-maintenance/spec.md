# CI and dependency maintenance

Status: ready-for-agent

## Problem Statement

The repository has working local checks and isolated integration tests, but a contributor can submit a change without running the same verification on a clean runner. Dependency findings also need a visible distinction between versions shipped at runtime and versions confined to developer tooling.

## Solution

Run the existing checks in CI on pull requests and the main branch. Give database and browser tests their disposable services, keep useful failure reports, and make runtime and development dependency audit results visible independently.

## User Stories

1. As a contributor, I want CI to install using declared tool versions and the frozen lockfile, so that local and hosted runs resolve the same dependencies.
2. As a contributor, I want type, lint, and architecture feedback on a pull request, so that I can fix regressions before review.
3. As a frontend maintainer, I want translation and generated contract checks, so that schema or message drift fails clearly.
4. As a maintainer, I want a production build of both apps, so that development-only assumptions surface before merge.
5. As a test maintainer, I want unit and coverage checks on a clean runner, so that their existing thresholds are consistently enforced.
6. As a backend maintainer, I want integration suites to use real disposable PostgreSQL and Redis, so that lock, migration, and queue behavior are exercised.
7. As a frontend maintainer, I want both Playwright projects to run, so that browser regressions are detected on desktop and mobile.
8. As a contributor, I want failing test reports and traces attached to the run, so that I can diagnose a failure without rerunning blindly.
9. As an operator, I want test dependencies and fixtures cleaned up, so that one run does not contaminate another.
10. As a maintainer, I want production dependency advisories shown separately, so that release risk is easy to identify.
11. As a developer-tool maintainer, I want the full audit tracked by dependency owner, so that tooling updates can be reviewed and verified.
12. As a maintainer, I want CI to use the current deterministic model and console OTP test paths, so that a first run needs no provider accounts.

## Implementation Decisions

- Add hosted CI for pull requests and main. Use repository-declared Node and pnpm versions and frozen installation. Cache the package store by OS and lockfile. Use current repository scripts as the checks.
- Group operations that emit the same backend outputs so they run in sequence in a job or in isolated workspaces. Give integration suites isolated runners or sequence them where they share test ports.
- Start the dedicated Compose services, wait for health checks, and use the repository's existing UUIDv7-owned fixtures. Install the matching Playwright Chromium runtime, run both projects, archive failure artifacts, and clean up the exact test environment after each run.
- Run architecture, translation, generated contract, production build, unit coverage, HTTP API, and browser checks.
- Produce separate runtime and full-workspace audit reports. Review newly introduced high or critical runtime advisories before release. Track developer-tool findings and temporary exceptions individually with their rationale.
- Use test data and the deterministic model and notification sinks. Hosted tests require no paid-provider, cloud email, or production database credentials.

## Testing Decisions

- Run the workflow on a clean hosted runner using normal install, build, and test commands. Treat the successful run and its reports as acceptance evidence.
- Verify representative failing case behavior using disposable changes, such as a stale contract or a failed browser assertion. Assert the corresponding check is red and evidence is attached.
- Verify the failure path still tears down the test services, preserves unrelated environments, and publishes only isolated test artifacts.
- Confirm runtime and developer-tool findings produce distinct reports, and record the clean-run checks maintainers can promote to required status.

## Out of Scope

Production deployment, a change to the test framework, an unrelated package rewrite, and creating provider accounts for CI.

## Further Notes

This work can start alongside Edit Quote. The earlier dependency upgrade resolved the audited production advisories at review time. Recalculate both audit results in CI rather than treating that historical result as current.

## Verification

- `actionlint` accepts the workflow. The generated core installed from the frozen lockfile and passed type checks, production builds, unit and HTTP tests, and generated contract checks against plain PostgreSQL and Redis.
- Adding a stale generated type in the disposable core made the contract check fail. The file was restored after the check.
- The [baseline inventory](audit.md) records independent runtime and full-workspace results.
- The workflow validates report shape and exit status. Valid workspace findings remain informational, and an unavailable report fails its step. Fresh runtime and workspace reports and a simulated registry error exercised those paths locally.
- Hosted execution, including the uploaded artifacts and teardown during a failed hosted run, remains pending.
