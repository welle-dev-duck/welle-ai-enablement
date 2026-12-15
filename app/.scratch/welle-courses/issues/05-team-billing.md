# 05: Team billing

**What to build:** Let a team administrator request seats and an owner purchase them for the selected team, including a course the owner already holds.

**Blocked by:** 04 Checkout recovery

**Status:** resolved

**Welle Courses stories:** 11, 12, 13, 16, 17, 18, 19, 20, 21, 54, 56

## Acceptance criteria

- [x] Choose or create a team and confirm the course and quantity. Only its current owner may authorize the order. Recheck authority after switching teams or losing a role.
- [x] Show scoped order history, original prices and purchased, claimed and remaining places per batch. Let managers copy each separate link. Buying more leaves existing links intact.
- [x] Exercise two teams and two purchases in Playwright, including voluntary buyer activation. Reject stale team and unauthorized billing requests through HTTP.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Team administrators request seats and owners authorize the current quote for the active team. Billing checks the live session and membership, records a single completed order per approved request and keeps original prices and links. See [seat requests](../../../apps/web/e2e/seat-request.spec.ts), [team switching](../../../apps/web/e2e/team-billing.responsive.spec.ts) and [HTTP checks](../../../apps/backend/test/courses.e2e-spec.ts).
