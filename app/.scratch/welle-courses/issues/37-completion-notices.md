# 37: Completion notices

**What to build:** Notify the learner when a course version is completed and when the corresponding certificate is ready.

**Blocked by:** 17 Certificates, 35 Purchase and activation notices

**Status:** ready-for-agent

**Welle Courses stories:** 46, 47, 48, 69

## Acceptance criteria

- [ ] Deliver distinct Hungarian in-app and email outcomes for completion and issuance. Link to the learner’s completion and original dated certificate, with authentication for private downloads.
- [ ] Send a certificate notice only when the PDF is available. If issuance is delayed or retried, preserve the completion notice and avoid duplicates in either channel.
- [ ] Verify both messages and their destinations through Playwright and captured mail. Replay passing submissions and worker delivery. Confirm another learner cannot use the private link.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
