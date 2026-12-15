# 35: Purchase and activation notices

**What to build:** Give buyers a purchase confirmation and learners an activation notice in a Hungarian in-app inbox and by email.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 9, 17, 25, 26, 69, 70

## Acceptance criteria

- [x] Use the existing queue and notifications infrastructure. Link each recipient to their own purchase or course. A team purchase alone does not generate a learner activation.
- [x] Only committed outcomes enqueue notices. Deduplicate by outcome, recipient and channel across retries and restarts. A repeated claim does not notify twice.
- [x] Verify the inbox and captured local email in Playwright. Replay delivery, interrupt a worker and force a rollback in integration tests. Check that another account cannot read the notice.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Private Hungarian inbox and transactional mail link to the buyer’s receipt or learner’s course. [HTTP tests](../../../apps/backend/test/notices.e2e-spec.ts) cover rollback, worker restart, replay and privacy. [Browser test](../../../apps/web/e2e/inbox.spec.ts) follows both links and checks the captured email.
