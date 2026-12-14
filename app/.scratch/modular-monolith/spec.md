# Enforce module ownership in the backend

Status: ready-for-agent

The separate generator was removed after implementation. The repository itself is the template. Projects and Quotes now each handle single-item and bulk mutations in the same service.

## Problem Statement

I want to reuse this template without having each feature know how another feature stores its data. Nest modules are already separate, but some features still query or update tables owned by their neighbors. Queue cleanup also depends on a trigger that writes across a module boundary. That makes it hard to change one feature safely and hard for a coding agent to know where a business rule belongs.

I want explicit ownership while keeping related operations easy to find. Quote moves, project deletion, logo replacement, and organization settings all depend on existing transaction guarantees. The refactor needs to preserve those guarantees and keep the number of providers proportionate to the work they do.

## Solution

Keep Customers, Projects, and Quotes as separate top-level features. Give every application table one owner and move its Drizzle definition beside that owner. Keep one PostgreSQL database and one migration stream. Use owner operations when a workflow crosses a boundary, and share a transaction where the business action must commit or roll back together. Have CI check the boundaries, and make the ownership guide discoverable from the repository's agent instructions.

## User Stories

1. As a template maintainer, I want one explicit owner for every application table, so that schema changes and persistence rules have a clear home.
2. As a backend contributor, I want table definitions alongside their owners, so that I can find the data model without tracing a shared schema barrel.
3. As a backend contributor, I want Customers, Projects, and Quotes to remain separate features, so that I can work on one capability without opening an umbrella module.
4. As a contributor, I want to inject Drizzle in the owning feature, so that query and transaction code stays readable.
5. As a coding agent, I want the repository instructions to point to table ownership and provider rules, so that I can follow them before changing code.
6. As a reviewer, I want CI to reject direct runtime access to another module's tables, so that ownership survives future changes.
7. As a reviewer, I want cross-module capabilities to expose a small typed contract, so that feature services depend on the operations they need.
8. As a maintainer, I want providers organized around cohesive responsibilities, so that adding a command does not automatically add a service file.
9. As an estimator, I want to move a quote and see both project revisions, the moved quote, and its audit update together, so that I can trust the resulting project history.
10. As an estimator, I want a stale or competing quote move to fail cleanly, so that it cannot overwrite a more recent change.
11. As an estimator, I want the distinction between project participants, a saved customer link, and the recipient snapshot to survive changes, so that a printed recipient stays accurate.
12. As an estimator, I want project search to find matching customer names across all results, so that pages and totals include every matching project exactly once.
13. As an estimator, I want quote lists to apply project archive status before pagination, so that the active and archived views stay accurate for both project-linked and standalone quotes.
14. As an organization administrator, I want member activity in one searchable and ordered feed, so that access changes and project events are visible in their actual sequence.
15. As an estimator, I want a project deletion to show accurate quote and publication counts and retain its audit record, so that the impact is clear.
16. As an estimator, I want individual and bulk deletion to remove linked queue work with the same transaction, so that rollback restores both the resource and its pending work.
17. As a queue operator, I want Queue to own cancellation and delivery state, so that other modules can remove linked work without knowing the outbox schema.
18. As an estimator, I want deletion of a customer used only as a quote recipient to clear the live link and retain the recipient snapshot, so that the quote still has its printed contact details.
19. As an organization owner, I want General and Business settings to share a versioned save operation, so that one screen cannot silently overwrite a newer save from the other.
20. As an organization owner, I want to edit the organization's name, slug, country, and default VAT and to clear VAT when needed, so that the settings transition preserves the current General form's capabilities.
21. As an organization administrator, I want the existing role and tenant checks to apply to the consolidated settings operation, so that edits remain restricted to authorized users.
22. As a new user, I want organization creation and membership administration to continue through Better Auth, so that onboarding, invitations, and roles keep working.
23. As an organization administrator, I want logo replacement to attach an immutable copy, so that an earlier upload URL cannot overwrite the published logo.
24. As an organization administrator, I want logo replacements and removals to take effect atomically with cleanup scheduling, so that the attached logo survives a failed save.
25. As an operator, I want abandoned promoted objects and replaced logo objects to be cleaned up durably, so that failures do not strand files.
26. As an organization administrator, I want a committed branding save to succeed when cache invalidation or signed URL generation fails, so that I can trust the save result.
27. As an operator, I want a paid agent job to recheck membership before execution, so that a job admitted before access was revoked cannot proceed on a stale authorization decision.
28. As a template user, I want to start a new project from the workspace in this repository, with its documented setup, schema, and CI checks.
29. As a maintainer upgrading an existing deployment, I want forward migrations and an explicit cutover for changed deletion behavior, so that existing records and queue guarantees survive the upgrade.

## Implementation Decisions

### Ownership and composition

| Module | Owned tables |
| --- | --- |
| Customers | `customer` |
| Projects | `project`, `project_customer`, `project_audit`, `estimating_work` |
| Quotes | `quote`, `publication`, `workflow_operation` |
| Auth | `user`, `session`, `account`, `verification`, `organization`, `member`, `invitation`, `member_activity` |
| Organizations | `organization_profile` |
| Branding | `organization_branding` |
| Storage | `storage_upload_intent` |
| Agent Demo | `agent_conversation`, `agent_run`, `agent_message`, `agent_todo`, `agent_summary_job` |
| Agent Usage | `agent_usage` |
| Queue | `work_outbox` |

- Keep Customers, Projects, and Quotes top-level. Place table declarations with their owners and assemble them through a central Drizzle schema entry point. Keep existing table names and data. Schema composition, foreign-key declarations, and migration and test fixtures use the appropriate schema entry point for their role.
- Let owners perform their own runtime reads, writes, and locks through injected Drizzle. Cross-module application code calls typed owner operations through narrow Nest exports. Keep feature dependencies acyclic. When only a read capability is needed, wire it independently of the full feature module. Bind compatible capabilities to existing providers where their responsibilities align.
- Group operations that share business rules or transactions, including individual and bulk mutations in Projects and Quotes. Use functions for pure decisions and shared transaction steps. Add a provider for a distinct capability, integration, or lifecycle.
- Compose owner-provided, tenant-scoped read projections when filtering, ordering, or counting across owners. Run those predicates before pagination and apply them to both rows and totals. For display-only data, use batched owner reads after pagination. Organizations combines Auth's access activity and Projects' project activity before search, count, and stable ordering. Live quote and project titles remain searchable as they are today.
- Make the architecture check and CI enforce runtime table ownership and acyclic module dependencies. Cover direct foreign-table access through the schema's public exports as well as direct model imports. Preserve the legitimate rights of schema composition, foreign-key declarations, migrations, and test fixtures. Keep the table owner and permitted boundary visible to agents through the repository instructions.

### Customer, project, and quote workflows

- The initiating use case opens the transaction and passes it to the owners that participate. Preserve the project-before-quote locking order, stable lock order for multiple projects, necessary customer locks, and version and association rechecks. Preserve the existing quote states, recipient behavior, role checks, and grounds for rejecting archived project changes.
- Quotes owns its association and content changes. Projects owns participant links, project revisions, work associations, and project audits. A quote move or prepare operation uses Projects' APIs for those effects within the quote transaction. Preserve recipient snapshots, standalone quote behavior, and capture replay behavior.
- Projects coordinates single and bulk project deletion. It validates versions under ordered locks, obtains affected quotes and publication counts through a Quotes-owned read capability, requests removal of linked outbox rows through Queue, records the audit, and deletes the project in the same transaction. Quote deletion requests the corresponding work removal through the owners too.
- Preserve documented foreign-key lifecycle agreements, including cascading project deletion and clearing a deleted customer's live quote link while retaining the recipient snapshot. A customer with project participation still has its existing deletion restriction. Replace the active project and quote deletion triggers that write to Queue's table with Queue-owned operations and a forward migration. Preserve the existing semantics for work a handler has already begun.

### Organization settings and asset lifecycle

- Both General and Business use the versioned organization profile operation. Organizations owns the version check and profile fields. Auth updates name, slug, country, and default VAT on its own organization row in the same transaction. Keep slug validation and uniqueness, preserve clearing VAT, and preserve the existing VAT behavior when rendering documents. Migrate the General form before reserving those edits for the versioned endpoint so the product workflow continues to work.
- General and Business submit the profile ID loaded into the form alongside its version. A save conflicts if the session moved to a different organization, including when both profiles have the same version. The verified actor still determines the organization used for the write.
- Route Better Auth's organization creation and membership management through its native operations. Keep public organization deletion disabled. Keep request authorization based on the verified organization actor, with one live caller membership check per ordinary request. Check the actor's current membership through Auth at execution time for background jobs that already require fresh authorization.
- Storage owns upload validation of scope, promotion, attachment leases, previews of staged uploads, and object cleanup. Branding validates image suitability and owns the attached key and logo selection. Prepare a private copy under a cleanup lease. In the save transaction, consume the promoted object's lease, serialize the change through Auth's organization lock, attach the new key or clear the current one, and schedule deletion of the replaced key through Storage.
- Preserve rollback behavior for branding and keep cleanup durable for abandoned promoted copies and replaced originals. Treat post-commit cache and signed-URL failures as post-commit effects. A committed save succeeds and can return without a signed URL.

### Upgrade

- Keep historical migration files. Coordinate any transition away from the deletion triggers with the release of the application code that requests removal explicitly, so an older API does not lose its cleanup path while still serving requests. Verify fresh install and upgrade from the existing schema, including the project and quote work association backfill.

## Testing Decisions

- Use the existing HTTP integration seam with disposable PostgreSQL, Redis, and storage. A good test observes returned results, resource visibility, ordering and counts, version conflicts, persisted audit history, owner-visible queue state, or successful retry and cleanup. Use database assertions when needed to prove that side effects commit or roll back together. Use the existing quote editing, opposing moves, deletion counts, queue recovery, and branding failure tests as prior art.
- Exercise Customers, Projects, and Quotes at their current HTTP routes. Cover stale versions, opposing quote moves, rollback, scoped associations, archived projects, standalone quotes, recipient snapshot retention, and project and quote deletion. Verify that pending work and audit history have the expected outcomes after both successful deletion and rollback. Cover bulk paths as well as individual operations.
- Exercise customer-name project search, quote filtering by project archive state, and the combined member activity feed on datasets where a match would be missed by filtering after pagination. Verify global page boundaries, counts, stable order, and tenant scope. Use the existing list and member activity suites as prior art.
- Exercise the versioned settings endpoint with role checks, current and stale versions, slug collisions, and unset VAT. Cover the General form in a browser against the same endpoint used by Business. Confirm that native organization creation and membership operations still work and the old settings write path cannot bypass the version. Run the existing CSRF regression and verify the new settings request remains on the protected mutation route.
- Exercise live storage behavior at the branding API, including preview, attachment, replacement, removal, rollback, and post-commit failures. Verify that the old upload target leaves the attached object intact and that the storage cleanup lifecycle removes abandoned and replaced objects. Use the existing signed asset and branding tests as prior art.
- Exercise authorization for queued agent work using the existing worker integration seam. Verify that membership revoked after admission is visible before paid execution. Keep the existing worker recovery and replica tests as regression coverage for Queue and Auth.
- Use the architecture checker as the structural acceptance seam. Verify rejection of a foreign runtime table access and a module cycle, and acceptance of owner reads, writes, and public projections. Verify the fresh and upgraded database and generated API contracts.

## Out of Scope

- An Estimating umbrella module, separate databases, microservice deployment, and introducing asynchronous messaging for existing atomic workflows.
- A generic repository layer, reusable CRUD framework, or a numerical target for provider count.
- An organization purge workflow, enabling public organization deletion, or changing the product's quote, project, and audit retention rules.
- New email or AI providers, changes to console OTP, a new CSRF mechanism, hosted CI rollout, and target-server capacity certification.

## Implementation and verification

Local implementation is complete. The workspace passed 96 unit, 53 HTTP, and four browser tests after consolidating the services and removing the generator. Type checking, architecture rules, and translation checks passed. Lint reported two existing backend warnings.

The migration test verifies existing queue associations, durable recovery, and rollback after cancellation for individual and bulk deletion. The bulk archive test confirms that one stale selection prevents all updates. The storage integration test verifies that the cleanup worker removes abandoned and retired objects. The browser test confirms that both settings forms send the profile ID and version they loaded. An HTTP test verifies that a matching version from a different profile still returns a conflict.

## Further Notes

The accepted module boundaries and agent-facing instructions live in the [module ownership guide](../../apps/backend/docs/module-ownership.md) and [ownership ADR](../../docs/adr/0001-top-level-feature-ownership.md). The [domain glossary](../../GLOSSARY.md) defines Customer, Project, Quote, standalone quote, and recipient snapshot.
