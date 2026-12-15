# 32: Staff permissions

**What to build:** Let a Super Admin grant and revoke staff permissions and suspend or restore accounts from the audited console.

**Blocked by:** 31 Staff support

**Status:** ready-for-agent

**Welle Courses stories:** 67, 68

## Acceptance criteria

- [ ] Separate Support and Super Admin permissions from team roles. Prevent unauthorized escalation through direct requests or stale sessions.
- [ ] Suspension and role revocation take effect on existing sessions. Restoration preserves the learner’s purchases and licenses. Show each privileged change with actor, target and time.
- [ ] Test revocation in a second signed-in browser and through HTTP, including after a fresh session. Verify Support cannot administer roles or suspend accounts.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
