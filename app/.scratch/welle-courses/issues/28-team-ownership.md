# 28: Team ownership

**What to build:** Let a team owner delegate administration, transfer ownership or deliberately close a team while protecting learners and purchase history.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 29, 30, 54, 55, 56, 57

## Acceptance criteria

- [x] Only the owner can change administrator privileges or transfer ownership to a current member. Enforce a valid owner through concurrent changes and refresh billing rights immediately.
- [x] Use an authorized, confirmed deletion workflow that accounts for existing example data and its cleanup rules. Keep unsafe generic deletion disabled. Invalidate unused links without erasing personal licenses or restoring seats.
- [x] Exercise ownership transfer and deletion in separate browser journeys. Check stale roles, retained access across two teams and safe refusal when related records prevent deletion.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Only the current owner can delegate, transfer leadership atomically or close a matching named team. Four owner operations check related example data before closure and billing is rechecked under lock. Generic deletion remains disabled. Seven HTTP tests and four [browser journeys](../../../apps/web/e2e/ownership.spec.ts) passed, including concurrent transfer, stale authority, cross-team preservation and link invalidation.
