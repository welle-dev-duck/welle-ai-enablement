# 17: Certificates

**What to build:** Automatically issue a branded Welle PDF for a completion and let the learner retrieve and share it from their account.

**Blocked by:** 16 Completion

**Status:** ready-for-agent

**Welle Courses stories:** 8, 29, 46, 47, 48, 49

## Acceptance criteria

- [ ] Include the learner’s name, course, completion date, unique identifier and a working verification QR code. Preserve the original dated credential after a revision, team departure or email change.
- [ ] Allow only the recipient to retrieve the private PDF. Public verification shows just the name, course, date and validity, with a clear invalid result for unknown identifiers.
- [ ] Download a real PDF in Playwright, decode the QR destination and open it signed out. Verify issuance is idempotent and HTTP responses exclude unrelated account and learning data.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
