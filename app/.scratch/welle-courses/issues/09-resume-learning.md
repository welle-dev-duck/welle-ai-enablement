# 09: Resume learning

**What to build:** Let a learner pick up the last lesson on another device and see completed, unfinished and newly added lessons.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 29, 31, 32, 33, 34, 42, 63

## Acceptance criteria

- [x] Persist reading position and lesson progress by learner and stable course and lesson identity. Keep courses from every team together and surface newly acquired courses.
- [x] Reordering or renaming lessons preserves prior progress. Mark added lessons separately without invalidating earlier achievements.
- [x] Verify resume from a fresh browser session, independent progress in two courses and access after team changes. Reject cross-account reads and writes through HTTP.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Learning persists each passage index and completed timestamp against stable learner, course and lesson IDs. The first seen catalog revision identifies later additions. The library separates new courses and shows completed counts. [HTTP coverage](../../../apps/backend/test/learning.e2e-spec.ts) checks isolation, reorder, renames, additions and deletion. [Fresh device tests](../../../apps/web/e2e/resume-learning.responsive.spec.ts) return to the completed lesson after switching teams.
