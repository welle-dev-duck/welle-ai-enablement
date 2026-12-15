# 26: Join requests

**What to build:** Let a learner ask to join a team using its join code and let an owner or admin approve or decline.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 52, 53, 54, 70

## Acceptance criteria

- [x] Identify the intended team without exposing a searchable organization directory. Distinguish membership requests from invitations and course claims.
- [x] Show pending and decided requests. Approval creates one membership, refusal leaves access unchanged, and neither outcome spends a seat.
- [x] Test both decisions in two browser profiles. Exercise duplicate submissions, competing decisions, invalid codes and unauthorized or cross-team requests through HTTP.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Added non-directory join codes, paginated applications and team decisions. Locked approvals enforce one membership, retain all decisions and never touch Licensing. Four [HTTP tests](../../../apps/backend/test/organizations.e2e-spec.ts) and two browser journeys cover invalid codes, concurrent submissions and decisions, isolation, refusal and reapplication.
