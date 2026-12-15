# 36: Membership notices

**What to build:** Notify the intended recipient of an invitation, the appropriate managers of a join request and the requester of its decision.

**Blocked by:** 25 Invitations, 26 Join requests, 35 Purchase and activation notices

**Status:** resolved

**Welle Courses stories:** 50, 51, 52, 53, 70

## Acceptance criteria

- [x] Provide Hungarian in-app and email delivery for eligible recipients. Preserve the existing invitation email for a new user without sending a second copy. Route recipients to the correct team or invitation.
- [x] An invitation still requires acceptance. A notification grants neither membership nor a license. Avoid leaking membership information across teams.
- [x] Verify invitation, approval and refusal in the local mailbox and inbox. Exercise retries and rollback and check that unauthorized or removed managers cannot open restricted details.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Existing verified invitees receive the same invitation link in their inbox and single original email. New addresses keep the original mail flow. Requests and decisions link to a scoped record. [Invitation](../../../apps/web/e2e/invitation.spec.ts) and [join](../../../apps/web/e2e/joins.spec.ts) journeys passed along with HTTP rollback, retry, removal and competing-decision checks.
