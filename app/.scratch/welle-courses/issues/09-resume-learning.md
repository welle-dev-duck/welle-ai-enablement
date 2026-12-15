# 09: Resume learning

**What to build:** Let a learner pick up the last lesson on another device and see completed, unfinished and newly added lessons.

**Blocked by:** 08 Shared player

**Status:** ready-for-agent

**Welle Courses stories:** 29, 31, 32, 33, 34, 42, 63

## Acceptance criteria

- [ ] Persist reading position and lesson progress by learner and stable course and lesson identity. Keep courses from every team together and surface newly acquired courses.
- [ ] Reordering or renaming lessons preserves prior progress. Mark added lessons separately without invalidating earlier achievements.
- [ ] Verify resume from a fresh browser session, independent progress in two courses and access after team changes. Reject cross-account reads and writes through HTTP.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
