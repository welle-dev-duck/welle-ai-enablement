# 16: Completion

**What to build:** Show the learner what remains and record completion once for the exact course version whose requirements they met.

**Blocked by:** 09 Resume learning, 14 Engineering practice, 15 Assessment attempts

**Status:** ready-for-agent

**Welle Courses stories:** 29, 33, 42, 43, 44, 45, 47, 64

## Acceptance criteria

- [ ] Allow different required lessons, exercises, quizzes and final scores for the two courses. Show progress and missing work in the player and library. Ignore the diagnostic score.
- [ ] NestJS evaluates the requirements from trusted results. A missing requirement prevents completion even with a passing final. A later content revision preserves the earlier completion.
- [ ] Test two rule sets in Playwright. Race qualifying requests and reject forged completion via HTTP. Verify exactly one dated completion per learner and qualifying version.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
