# 32: Staff permissions

**What to build:** Let a Super Admin grant and revoke staff permissions and suspend or restore accounts from the audited console.

**Blocked by:** 31 Staff support

**Status:** resolved

**Welle Courses stories:** 67, 68

## Acceptance criteria

- [x] Separate Support and Super Admin permissions from team roles. Prevent unauthorized escalation through direct requests or stale sessions.
- [x] Suspension and role revocation take effect on existing sessions. Restoration preserves the learner’s purchases and licenses. Show each privileged change with actor, target and time.
- [x] Test revocation in a second signed-in browser and through HTTP, including after a fresh session. Verify Support cannot administer roles or suspend accounts.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Super Admin operations serialize changes, prohibit self-lockout and record outcomes. Suspension revokes all sessions and disables cookie-only authentication in the pilot. Nine HTTP and three browser cases including [revocation in an active browser](../../../apps/web/e2e/permissions.spec.ts) passed. The first operator must be provisioned explicitly as documented.
