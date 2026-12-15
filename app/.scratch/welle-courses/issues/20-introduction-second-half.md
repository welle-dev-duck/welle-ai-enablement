# 20: Introductory course — second half

**What to build:** Give a beginner the remaining 10–13 Hungarian lessons on harnesses, agent tools, approvals and everyday workflows.

**Blocked by:** 10 Reading modes, 12 Narration, 15 Assessment attempts, 18 LLM demonstrations

**Status:** resolved

**Welle Courses stories:** 2, 35, 36, 37, 39, 41, 44, 45, 63, 64

## Acceptance criteria

- [x] Use examples that distinguish model output from actions taken by a harness. Include approval practice, reusable prompts, glossary entries, timed narration and quizzes.
- [x] Provide an independently testable final assessment and declare this section’s requirements. Coordinate duration with the first half for a combined target of 90–120 minutes.
- [x] Verify a workflow, a refused tool action, copying a prompt and a final retry through the player. Validate media and assessment references for the section.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 11 adds twelve more voiced lessons, seven chapter quizzes in total and an independently retryable final. The tool approval quiz is required. The full estimate includes 22m34s recorded speech, about 50 minutes of guided tasks and 20–35 minutes of interactive practice and assessments. All 12 new MP3s matched their timelines. The [workflow](../../../apps/web/e2e/workflows.responsive.spec.ts), assessment and completion journeys passed on desktop and mobile after fixing the mobile navigation wait. Twelve Learning API tests, types, architecture, lint and translation checks passed.
