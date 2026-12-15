# 08: Shared player

**What to build:** Open either course from Tanulmányaim in the same focused Hungarian player and browse chapters in any order.

**Blocked by:** 01 Versioned catalog

**Status:** resolved

**Welle Courses stories:** 3, 4, 9, 10, 28, 31, 34, 63

## Acceptance criteria

- [x] Use reusable structured blocks for the two sample lessons, including formatted text, a diagram and an explanation. Show a responsive outline, previous and next actions and stable direct lesson links.
- [x] Resolve licenses independently of the active team on each protected read. Keep private content and answer keys out of public bundles and previews.
- [x] Use Playwright on desktop and mobile to jump between lessons and revisit a deep link. Check anonymous, unlicensed and licensed HTTP reads on both courses.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Both courses open in one player. The Git catalog now contains structured paragraphs, diagrams, examples, questions and explanations. The Learning module checks a personal license before serving the selected lesson and outline. See [desktop and mobile](../../../apps/web/e2e/player.responsive.spec.ts) and [HTTP checks](../../../apps/backend/test/courses.e2e-spec.ts).
