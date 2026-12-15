# 10: Reading modes

**What to build:** Let learners study the same passage in reading, illustrated notes and presentation views, then look up terms without losing their place.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 3, 4, 34, 35, 37, 63

## Acceptance criteria

- [x] Use the structured lesson content for all views, including diagrams and illustrated explanations. Preserve the current passage on a mode change.
- [x] Open a glossary definition from a term, then restore the passage, focus and selected mode with the keyboard or touch controls.
- [x] Demonstrate the three views on both courses in desktop and mobile Playwright journeys, including a long definition and a lesson without illustrations.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Reading, illustrated notes and presentation views reuse the same passages and the current position. Native glossary dialogs restore focus on close. [Responsive journeys](../../../apps/web/e2e/reading-modes.responsive.spec.ts) cover both courses, all modes, long definitions, the no-illustration case, Escape and touch return. The [HTTP suite](../../../apps/backend/test/courses.e2e-spec.ts) checks that definitions stay private.
