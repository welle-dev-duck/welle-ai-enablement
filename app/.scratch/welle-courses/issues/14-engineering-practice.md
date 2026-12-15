# 14: Engineering practice

**What to build:** Let an engineer work through a code exercise and a practice scenario, see feedback, retry and compare a worked solution.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 40, 41, 60, 63, 64

## Acceptance criteria

- [x] Support reusable code, exercise and scenario blocks. Offer explicit submission, test feedback, prompt copying and solution review. Preserve the learner’s own attempt.
- [x] Evaluate practice safely in isolation. Keep grading keys and protected solutions off public pages. Persist required exercise outcomes independently of team membership.
- [x] Test failed and successful submissions, retries and solution review in Playwright. Check that other accounts cannot read submissions or forge a passing outcome.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 6 adds reusable code, exercise and scenario blocks with prompt copying. Like the standalone labs, learners select implementations. The private grader checks the selected index against each authored test outcome, without executing submitted code. Migration 0031 retains individual attempts, including the submitted code and worked explanation. [Practice](../../../apps/web/e2e/practice.responsive.spec.ts) passed on both viewports. All four browser cases passed on repeat after a mobile sign-in timeout. All 22 focused API checks, types, architecture and message checks passed.

Practice submissions include the displayed learning version. A stale answer receives a conflict instead of being graded against a new set of choices.
