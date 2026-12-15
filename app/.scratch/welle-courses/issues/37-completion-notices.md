# 37: Completion notices

**What to build:** Notify the learner when a course version is completed and when the corresponding certificate is ready.

**Blocked by:** 17 Certificates, 35 Purchase and activation notices

**Status:** resolved

**Welle Courses stories:** 46, 47, 48, 69

## Acceptance criteria

- [x] Deliver distinct Hungarian in-app and email outcomes for completion and issuance. Link to the learner’s completion and original dated certificate, with authentication for private downloads.
- [x] Send a certificate notice only when the PDF is available. If issuance is delayed or retried, preserve the completion notice and avoid duplicates in either channel.
- [x] Verify both messages and their destinations through Playwright and captured mail. Replay passing submissions and worker delivery. Confirm another learner cannot use the private link.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Completion and issuance have separate messages. A missing name or failed PDF transaction preserves the dated completion. Retrying stores the original PDF once, with its notice. [HTTP checks](../../../apps/backend/test/learning.e2e-spec.ts) cover failed issuance, ownership and replay. [Mobile and desktop](../../../apps/web/e2e/completion.responsive.spec.ts) follow both notifications and verify the actual PDF and QR for both courses.
