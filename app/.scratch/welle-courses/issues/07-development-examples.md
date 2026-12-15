# 07: Development examples

**What to build:** Keep customer, project, quote and PDF examples available for development while excluding them from learner-facing deployments.

**Blocked by:** None (can start immediately)

**Status:** resolved

**Welle Courses stories:** 71, 72

## Acceptance criteria

- [x] Apply the development boundary to navigation, direct routes, public example links and corresponding HTTP operations. Preserve authentication, organizations, storage, notifications and queues.
- [x] Verify the existing development CRUD and PDF journeys still run. In a deployment without example access, check direct page and API requests as well as navigation.
- [x] Repeat the public department, inquiry and offline course checks. The public six-lesson Engineering offer remains unchanged.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Only development and isolated example tests register the example controllers and project activity contribution. The learner web build excludes the links, creation dialog and document preview, and rejects direct routes. See [HTTP coverage](../../../apps/backend/test/development-examples.e2e-spec.ts) and [learner build](../../../apps/web/e2e/development-examples.private.ts). The development CRUD, publication, PDF, department and inquiry journeys passed alongside 14 standalone course checks.
