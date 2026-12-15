# 34: Publication and prices

**What to build:** Let a Super Admin manage course visibility and net prices while testing revisions privately.

**Blocked by:** 01 Versioned catalog, 31 Staff support

**Status:** ready-for-agent

**Welle Courses stories:** 1, 2, 16, 65, 67, 68, 72

## Acceptance criteria

- [ ] Preview a version and its price, confirm the change and record actor, target, time and outcome. Ensure repeat imports respect the publication decision.
- [ ] Apply prices to new orders only. Preserve historical receipts and existing license access. Keep the 61-lesson Engineering import private pending clearance and preserve the separate public offering.
- [ ] Check visitor, pilot learner, licensed learner, Support and Super Admin views and direct HTTP reads. Check a price change against an earlier order and confirm public simulated checkout stays disabled.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
