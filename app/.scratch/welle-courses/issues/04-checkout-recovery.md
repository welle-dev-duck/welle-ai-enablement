# 04: Checkout recovery

**What to build:** Give buyers a reliable receipt even when confirmation is interrupted, canceled or retried.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 9, 13, 14, 15, 16, 17, 19

## Acceptance criteria

- [x] Show the simulated charge, course, buyer or selected team, quantity, unit price, currency and total before confirmation. Derive prices and purchasing authority on the server.
- [x] Persist the original terms, status and fulfillment identity. A personal success grants immediate access. A successful team order makes all purchased seats available without enrolling the buyer.
- [x] Recover a lost response after a reload without a duplicate order or batch. Reject reuse with different terms. Failed and canceled simulations leave no usable access.
- [x] Verify receipts after a price change in Playwright. Test duplicate confirmations, invalid quantities, forged prices and rollback via HTTP. Keep real payments and public checkout disabled.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Migration 0026 retains original fulfillment IDs and amounts. New receipts include buyer, team, course, simulation result and pricing. A repeated confirmation must match the original cart and result. See the [lost response journey](../../../apps/web/e2e/checkout-recovery.responsive.spec.ts), [catalog upgrade](../../../apps/web/e2e/catalog.upgrade.ts) and [HTTP checks](../../../apps/backend/test/courses.e2e-spec.ts).
