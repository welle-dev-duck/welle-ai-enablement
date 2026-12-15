# 25: Invitations

**What to build:** Let a team owner send an email invitation and the intended person sign in on the auth host to accept it explicitly.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Welle Courses stories:** 5, 6, 50, 51, 54, 70

## Acceptance criteria

- [ ] Reuse organization invitations with the correct team and proposed role. Owners can invite admins. Managers can invite ordinary members within their permissions.
- [ ] Verify the recipient before acceptance. Handle a wrong account, expired link or replay without granting an unintended membership. Return to the right team on the courses host.
- [ ] Use captured mail and two browser profiles to verify the invitation journey. Check seat counts, licenses and other memberships are unchanged.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
