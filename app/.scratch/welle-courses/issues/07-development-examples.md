# 07: Development examples

**What to build:** Keep customer, project, quote and PDF examples available for development while excluding them from learner-facing deployments.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Welle Courses stories:** 71, 72

## Acceptance criteria

- [ ] Apply the development boundary to navigation, direct routes, public example links and corresponding HTTP operations. Preserve authentication, organizations, storage, notifications and queues.
- [ ] Verify the existing development CRUD and PDF journeys still run. In a deployment without example access, check direct page and API requests as well as navigation.
- [ ] Repeat the public department, inquiry and offline course checks. The public six-lesson Engineering offer remains unchanged.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
