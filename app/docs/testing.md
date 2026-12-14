# Testing

Run pnpm test:infra to start the clone's dedicated PostgreSQL/Redis services on 55433/56380. TestDatabase creates UUIDv7-scoped databases with ownership markers and drops only databases it owns. Never point tests at the development database.

pnpm test:unit runs backend and frontend unit tests. pnpm test:api builds and runs the HTTP suites against real authentication, PostgreSQL, and Redis. The suites cover tenant scoping, version conflicts, offer publication, migrations, and queue recovery.

pnpm test:e2e runs the browser suite against an isolated backend and production frontend on 4300/4301. The test-only browser entry exposes token-protected fixture, mail, and shutdown endpoints. Browser tests verify OTP sign-in, the dashboard, draft position editing, and offer preparation and publication.

Run pnpm api:generate after changing controller/DTO contracts and pnpm api:check to verify generated artifacts. DTO component schemas are also exported for retained domain-model shapes that have no active specialized workflow endpoints.

No test needs a paid-provider credential. The seed is separately verified for repeatability and preservation of human edits.

## Hosted checks

Workspace CI runs application checks and the dependency audit as separate jobs. Integration tests use a dedicated PostgreSQL, Redis, and MinIO Compose project. CI tears down those services after each run and attaches test and service logs when integration tests fail. [Workflow](../.github/workflows/ci.yml)

The GitHub checks are named **Welle checks** and **Dependency audit**. Review the first clean hosted run before making them required on the main branch. [Dependency audit policy](dependency-audit.md)
