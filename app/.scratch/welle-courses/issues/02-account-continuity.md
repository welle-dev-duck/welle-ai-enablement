# 02: Account continuity

**What to build:** Let a learner keep one account and library when changing email or returning through a configured sign-in provider.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 3, 4, 5, 6, 8, 29, 31

## Acceptance criteria

- [x] Expose profile and account settings from the course menu. Verify a replacement email before switching. Reject a conflicting address without losing the original login.
- [x] Return from email OTP or configured Google and Apple sign-in to the intended course or claim review. Reject untrusted destinations and keep session credentials out of URLs.
- [x] Exercise the auth and courses hosts on desktop and mobile. Verify sign-out, sign-in under the new address and unchanged license and order identities. Use local provider doubles where needed.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Learners can edit their profile and verify both email addresses from the course menu. See the [desktop and mobile journey](../../../apps/web/e2e/account-continuity.responsive.spec.ts), [conflict test](../../../apps/backend/test/account.e2e-spec.ts) and [Google and Apple callbacks](../../../apps/web/e2e/course-provider.spec.ts).

The session bridge shares one frontend address. Verification uses a separate ten-request burst limit with six seconds of inactivity for recovery. The bridge honors one short server-requested delay after HTTP 429. A NestJS HTTP case verifies that throttling leaves the pending transfer usable. Sign-in and OTP delivery retain their existing policies.
