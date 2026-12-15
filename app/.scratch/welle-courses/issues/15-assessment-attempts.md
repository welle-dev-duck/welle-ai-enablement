# 15: Assessment attempts

**What to build:** Let learners attempt a diagnostic, a chapter quiz and a final assessment and see the result of every attempt.

**Blocked by:** 08 Shared player

**Status:** ready-for-agent

**Welle Courses stories:** 43, 44, 45, 60, 63, 64

## Acceptance criteria

- [ ] Use versioned assessment identities and server-side scoring. Show the applicable passing threshold, defaulting to 80% for the final. Keep diagnostic results separate.
- [ ] Allow unlimited retries and preserve prior attempts. Prevent a retry of the same submitted request from recording an unintended extra attempt.
- [ ] Exercise a failed final followed by a pass in Playwright. Check exact threshold scores, private answers, forged scores and missing licenses through HTTP.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
