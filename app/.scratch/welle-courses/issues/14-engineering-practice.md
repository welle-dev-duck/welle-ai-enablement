# 14: Engineering practice

**What to build:** Let an engineer work through a code exercise and a practice scenario, see feedback, retry and compare a worked solution.

**Blocked by:** 08 Shared player

**Status:** ready-for-agent

**Welle Courses stories:** 40, 41, 60, 63, 64

## Acceptance criteria

- [ ] Support reusable code, exercise and scenario blocks. Offer explicit submission, test feedback, prompt copying and solution review. Preserve the learner’s own attempt.
- [ ] Evaluate practice safely in isolation. Keep grading keys and protected solutions off public pages. Persist required exercise outcomes independently of team membership.
- [ ] Test failed and successful submissions, retries and solution review in Playwright. Check that other accounts cannot read submissions or forge a passing outcome.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
