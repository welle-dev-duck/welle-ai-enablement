# Testing

Run pnpm test:infra to start the clone's dedicated PostgreSQL/Redis services on 55433/56380. TestDatabase creates UUIDv7-scoped databases with ownership markers and drops only databases it owns. Never point tests at the development database.

pnpm test:unit runs backend and frontend unit tests. pnpm test:api builds and runs the HTTP suites against real authentication, PostgreSQL, and Redis. The suites cover tenant scoping, version conflicts, offer publication, migrations, and queue recovery.

pnpm test:e2e runs the browser suite against an isolated backend and production frontend on 4300/4301. The test-only browser entry exposes token-protected fixture, mail, and shutdown endpoints. Browser tests verify OTP sign-in, the dashboard, draft position editing, and offer preparation and publication.

With the test services running, use `pnpm test:api courses.e2e-spec.ts` to check license authorization, idempotency, competing claims and remaining capacity. The test servers use `courses.localhost:4301` and `auth.localhost:4301`. The mail adapter holds login codes in memory. Run `node --test kurzus/course.test.cjs` separately from the repository root to verify the offline course.

Run pnpm api:generate after changing controller/DTO contracts and pnpm api:check to verify generated artifacts. DTO component schemas are also exported for retained domain-model shapes that have no active specialized workflow endpoints.

No test needs a paid-provider credential. The seed is separately verified for repeatability and preservation of human edits.

## Browser journeys

Run these commands from `app/` with the test PostgreSQL and Redis services running. The browser suite uses Chromium in desktop and mobile configurations. Payments are simulated. Run the suites one at a time because they share ports 4300 and 4301.

| Command                                                                        | Coverage                                                                                                                                                    |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test:e2e returning-buyer`                                                | Returning buyers, checkout in two tabs, a second course, failed and canceled payments, lost responses, seat limits, competing claims and member permissions |
| `pnpm test:e2e courses.responsive checkout-recovery team-billing seat-request` | Purchase and activation across accounts, missing team confirmations, switching teams and owner approval                                                     |
| `pnpm test:e2e landing.responsive public-inquiry`                              | Public offers, calculators, form validation, retries and anonymous submission to the local API                                                              |
| `pnpm test:e2e dashboard.responsive`                                           | Customers, projects, prepared quotes, draft editing and saved display preferences                                                                           |
| `pnpm test:e2e`                                                                | All standard browser journeys, followed by catalog upgrades after the other projects pass                                                                   |

Open `apps/web/playwright-report/index.html` after a run. Failure traces and screenshots are in `apps/web/test-results/`. Tests using `with-fixture.ts` receive a distinct customer email for anonymous inquiries. Use that address so teardown removes only the submissions from that test.

## Hosted checks

Workspace CI runs application checks and the dependency audit as separate jobs. Integration tests use a dedicated PostgreSQL, Redis, and MinIO Compose project. CI tears down those services after each run and attaches test and service logs when integration tests fail. [Workflow](../.github/workflows/ci.yml)

The GitHub checks are named **Welle checks** and **Dependency audit**. Review the first clean hosted run before making them required on the main branch. [Dependency audit policy](dependency-audit.md)
