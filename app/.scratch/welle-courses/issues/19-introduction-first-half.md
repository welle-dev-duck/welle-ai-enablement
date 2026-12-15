# 19: Introductory course — first half

**What to build:** Give a beginner the first 10–12 original Hungarian lessons of Introduction to LLMs and Harnesses.

**Blocked by:** 10 Reading modes, 12 Narration, 15 Assessment attempts, 18 LLM demonstrations

**Status:** resolved

**Welle Courses stories:** 2, 35, 36, 37, 39, 43, 45, 63

## Acceptance criteria

- [x] Cover tokens and inference, reasoning limitations, context and memory, and model choice. Use concrete examples, illustrated explanations, the token and context demonstrations and a diagnostic.
- [x] Include aligned narration, glossary entries and chapter quizzes. Publish a coherent first section in the private pilot with stable identities and realistic durations.
- [x] Walk a beginner through the diagnostic, an interactive example and a quiz on mobile. Check each lesson’s references, narration timing and quiz availability.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Revision 10 publishes twelve original Hungarian lessons across the first four chapters. The two existing lessons keep their identities. The diagnostic and each chapter quiz are available in the private player. Audio uses the offline Hungarian Szabolcs voice and sentence boundaries measured from PCM by [the generator](../../../apps/backend/scripts/record-foundations.ps1). The 11m26s spoken material plus twelve two-minute exercises, demos, diagnostic and quizzes take about 45 minutes. All 12 MP3s matched their timelines within 1 ms. [Foundations](../../../apps/web/e2e/foundations.responsive.spec.ts), navigation, modes and resume passed in 8 desktop/mobile journeys. Both HTTP suites passed 27 tests.
