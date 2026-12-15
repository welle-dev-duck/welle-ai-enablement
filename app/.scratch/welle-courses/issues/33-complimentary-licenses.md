# 33: Complimentary licenses

**What to build:** Let a Super Admin give a learner permanent access to one course without charging them or consuming a purchased seat.

**Blocked by:** 31 Staff support

**Status:** resolved

**Welle Courses stories:** 28, 31, 67, 68

## Acceptance criteria

- [x] Show the target learner and course before confirmation. Record the grant’s origin, actor, time and reason separately from paid fulfillment.
- [x] An existing license or a repeated grant cannot duplicate access. Team quantities, buyer receipts and reporting remain unchanged.
- [x] Verify immediate access in the recipient’s library and the audit history in the console. Test concurrent grants and denied requests by Support or team managers.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Super Admin grants record actor, reason and timestamp independently of paid orders. An exclusive origin constraint and the existing per-course license key prevent duplicate grants. Verified with 21 HTTP tests and three browser scenarios including [immediate library access](../../../apps/web/e2e/grant.spec.ts).
