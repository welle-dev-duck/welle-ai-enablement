# 06: Claim review

**What to build:** Let a recipient understand what activation shares and recover safely when the claim link changes.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 59, 60, 61, 62

## Acceptance criteria

- [x] Before confirmation show the course, signed-in identity, lifetime commitment and reporting policy for current, external and former members. Allow switching account without spending a seat.
- [x] Only explicit confirmation consumes capacity. A valid claim never creates membership. Duplicate activation returns the owned course and keeps the remaining count unchanged.
- [x] Give actionable Hungarian guidance for invalid, replaced, disabled and exhausted links, including when availability changes during review. Managers can disable or rotate links without restoring spent seats.
- [x] Test link replacement and duplicate access in two browser profiles. Retain the HTTP race tests and prove failed grants roll back without consuming capacity.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

The recipient can review the signed-in email, commitment and privacy policy, change accounts and recover if the buyer disables or replaces the link. A stale account cannot consume capacity from the review screen. [Desktop and mobile](../../../apps/web/e2e/claim-review.responsive.spec.ts) cover replacement and duplicate access. [HTTP tests](../../../apps/backend/test/courses.e2e-spec.ts) include simultaneous claims, an injected database constraint failure, retry and unchanged membership.
