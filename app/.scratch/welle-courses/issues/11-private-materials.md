# 11: Private materials

**What to build:** Let a licensed learner watch private video, copy a prompt and download a lesson resource while keeping free materials accessible.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 4, 29, 41, 63, 65

## Acceptance criteria

- [x] Render reusable video, prompt and download blocks. Preserve prompt formatting and supply a usable download name and an understandable error when a resource is unavailable.
- [x] Authorize private delivery against the learner’s course license. Preserve explicitly free assets and keep paid media out of public bundles.
- [x] Verify copying, playback and download in a browser. Use HTTP tests for anonymous and wrong-course access, expired delivery links and continued access after leaving a team.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Lesson video and worksheet requests check both course ownership and a short-lived URL bound to the current account. The browser test [plays the WebM, copies the multiline prompt, downloads the named file and handles an expired response](../../../apps/web/e2e/materials.spec.ts). [HTTP tests](../../../apps/backend/test/learning.e2e-spec.ts) verify byte ranges, denied access, expiry and access after departure. Existing free public assets remain on their original routes.
