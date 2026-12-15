# 21: Engineering chapters 1–2

**What to build:** Let a licensed pilot learner work through Engineering lessons 1–20 using the original first two chapters.

**Blocked by:** 10 Reading modes, 12 Narration, 14 Engineering practice, 15 Assessment attempts

**Status:** resolved

**Welle Courses stories:** 34, 35, 36, 37, 40, 41, 43, 63, 65, 72

## Acceptance criteria

- [x] Establish a repeatable, private import from the standalone course. Map stable lesson identities, illustrations, glossary references, narration and timings, practice, solutions, scenarios, milestones and chapter quizzes where present.
- [x] Include the original diagnostic and make its score independent of completion. Reimport safely without duplicating lessons or publishing private assets.
- [x] Compare all 20 lessons with the source and demonstrate one narrated lesson, exercise and quiz in the browser. Run the offline regression suite and preserve the separate six-lesson public offer.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

[Offline importer](../../../apps/backend/scripts/import-engineering.mjs) accepts 20, 39 or 61. It imports Git course content, stable UUIDs, glossary, stepped illustrations, 14 voice timelines, Cadence exercises, chapter quizzes and diagnostic with both cases. The original LFS audio must be checked out alongside app/. Files are licensed and streamed from that tree. Revision 12 retains the pilot practice and final pending the original post-assessment. All 20 source lessons compared through HTTP. Reimport hashes matched. 14 standalone and 51 browser cases passed, then 14 Learning API and both [illustrated browser cases](../../../apps/web/e2e/engineering.responsive.spec.ts) passed after the guide refinement. Types, architecture, lint and translation checks passed.
