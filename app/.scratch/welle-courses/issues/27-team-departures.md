# 27: Team departures

**What to build:** Let a member leave or an authorized manager remove them while keeping their personal library intact.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 29, 30, 31, 54, 55, 57, 61

## Acceptance criteria

- [x] Offer leave and remove actions with explicit confirmation and appropriate role restrictions. Block a sole owner from abandoning a team with other members.
- [x] End team management access immediately, including stale sessions. Select another valid team or clear the active team. Retain the learner’s records and never restore spent seats.
- [x] Verify both voluntary departure and removal in Playwright. Check stale management requests, a previously claimed course and the unchanged remaining quantity via HTTP.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Serialized confirmed departures on Better Auth's organization routes under live team, role and session locks. Removal clears the team in every affected session and leaves licenses untouched. Verified 39 HTTP cases and eight browser journeys including [voluntary and managed departures](../../../apps/web/e2e/departure.spec.ts) with a redeemed seat.
