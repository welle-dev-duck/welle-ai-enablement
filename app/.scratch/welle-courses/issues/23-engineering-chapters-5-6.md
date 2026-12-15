# 23: Engineering chapters 5–6

**What to build:** Let learners study Engineering lessons 40–61 and take the closing assessment.

**Blocked by:** 21 Engineering chapters 1–2

**Status:** resolved

**Welle Courses stories:** 34, 35, 36, 37, 40, 41, 44, 45, 63, 64, 72

## Acceptance criteria

- [x] Use the shared import for the last two chapters, preserving illustrations, voice timings, links, exercises, scenarios, worked solutions, milestones and both quizzes.
- [x] Carry over the post-assessment and versioned passing requirements. Test this section independently of the chapters three and four import.
- [x] Verify all 22 source lessons, a practice retry and the final result through the player. Run offline regression checks and confirm private material stays out of the public offer.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Imported and compared all 22 remaining source lessons through the licensed player. Preserved the two quizzes, worked solutions, milestone exercises and 20-question final. The [last project retry](../../../apps/web/e2e/engineering-post.responsive.spec.ts) and qualification passed on desktop and mobile along with 17 HTTP and 14 standalone checks. A separate bounded autosave policy fixes 429 responses during rapid navigation.

The review added the missing sequence exercises and specification task, and preserved the original required quiz questions across retries.
