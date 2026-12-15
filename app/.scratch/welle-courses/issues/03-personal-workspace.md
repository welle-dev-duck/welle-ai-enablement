# 03: Personal workspace

**What to build:** Create a private single-person workspace automatically when a learner buys for themselves, without asking them to set up a business.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 7, 9, 10, 31, 54

## Acceptance criteria

- [x] Associate existing personal orders and subsequent personal purchases with the same workspace. Keep company membership, active team selection and team reports separate.
- [x] Personal checkout opens the first lesson immediately. An existing license shows a continuation action, and team checkout remains available.
- [x] Use two concurrent HTTP requests to prove one workspace per buyer. In Playwright, buy without a team and confirm the same library after switching teams.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Migration 0025 associates existing private orders with the buyer’s workspace and excludes team batches. Concurrent purchases share one workspace without creating a membership. See the [HTTP checks](../../../apps/backend/test/courses.e2e-spec.ts), [migration test](../../../apps/backend/test/catalog-migration.e2e-spec.ts) and [team-switch journey](../../../apps/web/e2e/personal-workspace.responsive.spec.ts).
