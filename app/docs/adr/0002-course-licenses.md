# Give each learner a permanent license when they claim a seat

Accepted on 14 December 2026 for the design of [Welle Courses](../../.scratch/welle-courses/spec.md). The local pilot implements simulated fulfillment and permanent claims.

## Context

Welle sells self-paced courses individually and in quantities for teams. The reference is Matt Pocock’s [AI Coding Crash Course for teams](https://www.aihero.dev/workshops/ai-coding-crash-course/for-teams) and [AI Hero’s licensing FAQ](https://www.aihero.dev/faq). Their team purchase gives the buyer a registration link with limited capacity. Each learner who claims a seat owns a non-transferable license.

## Decision

An order records who paid. A seat records how much of a team purchase has been claimed. A license records which learner can access a course. Organization membership controls team administration independently.

- A completed personal purchase grants the purchaser a license immediately. A personal workspace can hold the order behind the scenes.
- A completed team purchase of N seats gives the buyer a shared link with N successful claims available. The buyer can claim a seat for themselves on the same terms.
- Any signed-in learner with a valid link can claim an available seat. Claiming requires explicit confirmation. It neither requires nor creates organization membership.
- A learner can hold one lifetime license per course. A duplicate claim returns the existing course without consuming a seat. A claimed seat cannot be transferred, reclaimed or reused.
- Leaving, switching or deleting a team never removes a learner’s license, progress, notes or certificates. Membership changes can affect team reporting permissions.

This replaces the earlier proposals for mandatory organization onboarding, member-only activation codes and revocation when employment ends. The first release uses simulated payment in a private environment.

## Consequences

The buyer controls distribution of a limited-capacity link. Anyone who receives it could claim an unused seat. Managers must be able to disable or replace the link without affecting existing claims or increasing the remaining quantity.

Lesson and media authorization checks the personal license independently of the active team. Learners need a way to update their verified email so a work address does not become their only long-term route to the course.

Follow [feature ownership](0001-top-level-feature-ownership.md) for fulfillment and redemption. Commit the claim and license together. Enforce uniqueness in PostgreSQL and test competing claims for the last seat.
