# 18: LLM demonstrations

**What to build:** Let a beginner experiment with tokenization, context limits and proposed agent actions inside a lesson.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 4, 39, 63

## Acceptance criteria

- [x] Provide Hungarian interactive examples for changing text and token counts, filling a context window and approving or declining a simulated tool action.
- [x] Explain which behavior is simulated. Reset and replay examples without real external actions, paid credentials or access to a learner’s files.
- [x] Exercise changes, refusal, approval and reset in desktop and mobile Playwright journeys. Verify the surrounding lesson still requires the correct license.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 9 adds three licensed blocks with a simplified local tokenizer, a three-message context simulation and a tool proposal with accept/decline and replay. No learner files or providers are accessed. [Desktop and mobile scenarios](../../../apps/web/e2e/demos.responsive.spec.ts) passed, including reset, as did all 26 focused HTTP checks including wrong-course denial and private prompt exclusion.
