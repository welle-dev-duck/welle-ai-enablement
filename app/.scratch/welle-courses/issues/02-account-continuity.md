# 02: Account continuity

**What to build:** Let a learner keep one account and library when changing email or returning through a configured sign-in provider.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Welle Courses stories:** 3, 4, 5, 6, 8, 29, 31

## Acceptance criteria

- [ ] Expose profile and account settings from the course menu. Verify a replacement email before switching. Reject a conflicting address without losing the original login.
- [ ] Return from email OTP or configured Google and Apple sign-in to the intended course or claim review. Reject untrusted destinations and keep session credentials out of URLs.
- [ ] Exercise the auth and courses hosts on desktop and mobile. Verify sign-out, sign-in under the new address and unchanged license and order identities. Use local provider doubles where needed.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
