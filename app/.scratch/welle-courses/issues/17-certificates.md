# 17: Certificates

**What to build:** Automatically issue a branded Welle PDF for a completion and let the learner retrieve and share it from their account.

**Blocked by:** 16 Completion

**Status:** resolved

**Welle Courses stories:** 8, 29, 46, 47, 48, 49

## Acceptance criteria

- [x] Include the learner’s name, course, completion date, unique identifier and a working verification QR code. Preserve the original dated credential after a revision, team departure or email change.
- [x] Allow only the recipient to retrieve the private PDF. Public verification shows just the name, course, date and validity, with a clear invalid result for unknown identifiers.
- [x] Download a real PDF in Playwright, decode the QR destination and open it signed out. Verify issuance is idempotent and HTTP responses exclude unrelated account and learning data.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Every dated completion doubles as its immutable credential. The account menu opens a paginated certificate list with a recipient-only PDF and a minimal public verification link. If OTP signup left the name blank, the credential remains private until the learner fills in their profile and reopens the list. [Browser coverage](../../../apps/web/e2e/verify-certificate.ts) renders both PDFs, reads the actual QR with jsQR and verifies signed out on desktop and mobile. Nine Learning API tests passed including identity changes, unknown identifiers and anonymous or other-account PDF denial. Reused the restricted Welle font and PDF engine for both document types.

Public verification now requires an issued PDF as well as a named completion. A failed issuance cannot be verified until a retry succeeds.
