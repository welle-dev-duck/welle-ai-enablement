# 03: Personal workspace

**What to build:** Create a private single-person workspace automatically when a learner buys for themselves, without asking them to set up a business.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Welle Courses stories:** 7, 9, 10, 31, 54

## Acceptance criteria

- [ ] Associate existing personal orders and subsequent personal purchases with the same workspace. Keep company membership, active team selection and team reports separate.
- [ ] Personal checkout opens the first lesson immediately. An existing license shows a continuation action, and team checkout remains available.
- [ ] Use two concurrent HTTP requests to prove one workspace per buyer. In Playwright, buy without a team and confirm the same library after switching teams.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
