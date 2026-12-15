# 16: Completion

**What to build:** Show the learner what remains and record completion once for the exact course version whose requirements they met.

**Blocked by:** 09 Resume learning, 14 Engineering practice, 15 Assessment attempts

**Status:** resolved

**Welle Courses stories:** 29, 33, 42, 43, 44, 45, 47, 64

## Acceptance criteria

- [x] Allow different required lessons, exercises, quizzes and final scores for the two courses. Show progress and missing work in the player and library. Ignore the diagnostic score.
- [x] NestJS evaluates the requirements from trusted results. A missing requirement prevents completion even with a passing final. A later content revision preserves the earlier completion.
- [x] Test two rule sets in Playwright. Race qualifying requests and reject forged completion via HTTP. Verify exactly one dated completion per learner and qualifying version.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 8 requires the first lesson and final on both courses, plus the Foundations quiz or the Engineering exercise. Learning checks trusted results and retains a dated name/title snapshot per learner, course and qualifying version (0033). Prior completions survive import, diagnostic results are ignored, and requirements appear in the player and library. [Two course journeys](../../../apps/web/e2e/completion.responsive.spec.ts) passed on desktop and mobile, as did 24 API checks including concurrency, type and architecture checks.

In revision 16 the Engineering requirements follow the standalone milestones and final. Correct answers for marked quiz questions accumulate across attempts. The original pilot exercise and first lesson are optional in Engineering. A saved last lesson can retry completion after a delivery failure.
