# 31: Staff support

**What to build:** Let a Support specialist use the admin host to investigate users, teams, orders and claims and replace a claim link without joining a team.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 60, 66, 68

## Acceptance criteria

- [x] Restrict the staff console and its API to authorized staff. Keep staff permissions separate from team roles. Display only the information needed for support and exclude private learning data.
- [x] Replace a link through Licensing, invalidate the old link and retain existing claims and available capacity. Record actor, time, target, action and outcome without storing the link secret in the audit history.
- [x] Demonstrate the support journey and an authorized audit review in Playwright. Check that ordinary managers cannot enter, Support cannot perform Super Admin actions and no team membership is created.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Separate staff permissions protect the admin host, exact-email support lookup and audit log. Link replacement runs through Licensing and records the order identity and outcome atomically without the link. The [staff API](../../../apps/backend/test/staff.e2e-spec.ts) and three browser cases passed, including denial for a team owner and fresh replacement without membership.
