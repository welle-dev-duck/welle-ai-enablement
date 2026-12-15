# 11: Private materials

**What to build:** Let a licensed learner watch private video, copy a prompt and download a lesson resource while keeping free materials accessible.

**Blocked by:** 08 Shared player

**Status:** ready-for-agent

**Welle Courses stories:** 4, 29, 41, 63, 65

## Acceptance criteria

- [ ] Render reusable video, prompt and download blocks. Preserve prompt formatting and supply a usable download name and an understandable error when a resource is unavailable.
- [ ] Authorize private delivery against the learner’s course license. Preserve explicitly free assets and keep paid media out of public bundles.
- [ ] Verify copying, playback and download in a browser. Use HTTP tests for anonymous and wrong-course access, expired delivery links and continued access after leaving a team.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
