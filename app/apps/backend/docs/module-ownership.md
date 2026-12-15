# Backend module ownership

## Modules and tables

- Give each table one owning Nest module. Repositories in that module inject Drizzle and own queries, row locks, and writes. The module's services inject those repositories and own business rules and orchestration.
- Keep Customers, Projects, and Quotes as separate top-level features under `src/api/`. They share workflows and coordinate through public operations. Place a subordinate capability inside its owning feature.
- Place Drizzle table definitions in their owning modules. Keep one schema entry point for Drizzle, one PostgreSQL database, and one migration stream. Modules can take part in the same transaction through their public operations.

## Table owners

| Module | Tables |
| --- | --- |
| Staff | `staff_permission`, `staff_audit` |
| Catalog | `catalog_course`, `catalog_revision` |
| Orders | `course_order`, `personal_workspace`, `course_seat_request` |
| Learning | `lesson_progress`, `study_entry`, `assessment_attempt`, `practice_attempt`, `course_completion`, `course_certificate` |
| Notices | `course_notice` |
| Licensing | `course_batch`, `course_license` |
| Inquiries | `inquiry` |
| Customers | `customer` |
| Projects | `project`, `project_customer`, `project_audit`, `estimating_work` |
| Quotes | `quote`, `publication` |
| Auth | `user`, `session`, `account`, `verification`, `organization`, `member`, `invitation`, `member_activity`, `team_join_code`, `team_join_request` |
| Organizations | `organization_profile` |
| Branding | `organization_branding` |
| Storage | `storage_upload_intent` |
| Queue | `work_outbox` |

Notices reserves one inbox item per recipient and outcome. The same transaction stages email through Notifications and its durable outbox. Only the authenticated recipient can page through the inbox.

Staff roles are assigned separately from Better Auth users and organization roles. Provision the initial Super Admin on a private installation by inserting its verified user ID and the role `super` into `staff_permission` under operator control. No role is granted by signing up. The admin host then handles audited permission changes. Suspensions revoke sessions and leave ownership, learning data and purchases intact. Investigations use an exact email lookup. Only Licensing rotates order links. Staff records the actor and order ID in the same transaction, excluding the secret.

Team Reporting owns no tables. It combines current membership, funded claims, and course-specific Learning summaries under one active team lock. External and former claims affect only capacity. The 100-member organization limit bounds the individual rows for each course.

Learning authorizes every protected lesson against Licensing’s learner and course pair, then projects the selected lesson and outline from one Catalog revision. Team selection is independent of this access check. Learning retains the first catalog revision seen, a reading position and a completion timestamp per learner, course and lesson. Deleting the Auth user cascades to private progress. Deleting a team has no effect on it.

Physical deletion of an Auth user also removes their personal workspace, join requests, private notes and bookmarks, practice and assessment attempts, completions, staff permissions and inbox entries. Certificates cascade through the completion so that verification stops exposing a deleted learner. Orders, licenses and seat requests retain their history with a null user reference. Leaving a team or removing a member does not delete the Auth user and therefore preserves learner records. The pilot migration test checks the cascade paths after upgrading existing purchases.

Catalog owns permanent course identities. Orders and Licensing reference them with non-cascading foreign keys. A new catalog revision cannot remove a purchased course or rewrite its orders. See `test/catalog-migration.e2e-spec.ts` for the pilot upgrade.

Inquiries accepts anonymous, rate-limited submissions from the public website. These records have no organization membership and no public read API.

Organizations owns the combined activity endpoint. It reads access activity from Auth and project activity from Projects through their public operations. Notifications submits work through Queue.

## Cross-module reads

When another module's data affects matching, sorting, or totals, have the table owner export a narrow, tenant-scoped read projection. The consumer may compose that projection into its query. Apply the same tenant scope and filters to the page and count. Apply the cursor bound to the page only. For example, Customers provides the matching customer IDs as a parameterized subquery, and Projects applies it to its project participants before pagination. Use a batched owner read after pagination for display-only fields. Projects preloads the IDs from its participant table and resolves customer details through the Customers read capability.

## Foreign keys and deletion

Orders keeps seat requests within a single Auth organization. Deleting the requester clears the actor reference. Deleting the organization removes the requests and detaches receipts. A successful order uniquely references the request it filled. The course tests exercise tenant isolation, duplicate confirmations and organization cleanup.

Orders creates a private workspace keyed by the Auth user's UUIDv7 at personal checkout. It never writes an organization or membership. Deleting the user removes the workspace and clears the order's buyer and workspace references while retaining the receipt. The pilot upgrade test covers this lifecycle.

Cross-module foreign keys are lifecycle agreements. Record the affected owners, what a parent deletion does to dependent records, and a test for that behavior. Preserve the existing relationships and tenant boundaries. For example, customer deletion clears a live quote recipient link while preserving the printed recipient snapshot.

Use the owning module's transaction-aware operation for workflow effects such as removing queued work. Replace the runtime project and quote deletion triggers that write to `work_outbox` with a Queue-owned operation in a forward migration. Preserve historical migration files.

Projects coordinates individual and bulk project deletion. In one transaction it locks and checks the project versions, reads the affected quotes and publication counts through a Quotes-owned read capability, asks Queue to remove linked work, records the audit, and deletes the project rows. Wire the Quote read capability independently of the full Quotes module, since quote moves call Projects.

Keep public organization deletion disabled. The pilot closure operation requires the active owner and a matching team name. Under a team lock it refuses closure when Customers, Projects, Quotes or Branding still hold records. This leaves attached files and queued work to their normal cleanup paths. Project audit records remain independent. Auth clears active selections and removes memberships, invitations and join records. Historical orders and licenses survive with the team detached. Detached batches can no longer be redeemed.

## Organization settings

Use the versioned organization profile operation for both the General and Business settings forms. Each form submits the profile ID and version it loaded. Organizations compares both against the row selected by the guard-provided actor. Auth updates name, slug, country, and default VAT on its organization row through an owner operation in the same transaction. Preserve the General form's ability to clear default VAT. Use Better Auth for organization creation and invitations. Auth serializes join decisions and membership grants under the same team lock. A team has at most one membership and one pending request per account.

## Branding logo replacement

Storage owns upload authorization, object promotion, attachment leases, and object cleanup. Branding validates the image and owns the attached logo key. Storage creates a cleanup lease before copying the upload to a private key. The save consumes that lease, serializes the branding update through Auth's organization lock, attaches the private key, and schedules deletion of the previous key through Storage in one transaction.

On rollback, the previous logo stays attached and the promoted object remains eligible for cleanup. After commit, cache and URL-signing failures leave the save successful.

## Before changing a feature

1. List the tables the change reads, writes, or locks. Identify the owner of each table and any authorization, version, or lock-order rules involved.
2. Keep table access with the owner. For cross-module work, call a narrow operation exported by that module. Use a typed interface and Nest injection token for cross-module capabilities the application owns.
3. If several operations must commit together, let the initiating use case open a transaction and pass it to the participating owner operations. Keep existing lock order, actor scope, and rollback behavior.
4. Verify the operation at its public entry point and run `pnpm check-architecture`. CI checks runtime table ownership, schema registry imports, and import cycles.

## Provider scope

Keep operations together when they share business rules and transaction guarantees. Customers, Projects, and Quotes each handle single-item and bulk mutations in the same service. Add a provider when a separate business capability, lifecycle, or external integration needs one. Use functions for pure rules and shared transaction steps.

Register feature repositories as Nest providers in the owning feature and keep them private to that feature. Export public operations through existing capability tokens. Start transactions through `UNIT_OF_WORK` when a service coordinates multiple operations and pass the same transaction to every participating repository and owner operation. An optional transaction argument may use the pooled connection for a standalone read.

Use the same repository for internal operations and public reads when they work on the same records. Bind the read token to the repository with `useExisting` and let foreign features inject only the token. Customers and Projects register these providers in their persistence modules so callers can use them independently of the feature controllers and services. Keep project audit records, their history and statistics, and their member activity projection in the project audit repository.

Use `RepositoryError` for persistence failures and its subclasses for missing rows and write conflicts. Preserve the PostgreSQL cause internally. Use `ServiceError` for business rules and use-case failures. The HTTP filter maps both to the existing API error envelope and sends a generic message for unexpected persistence failures.

Quotes owns its calculation and publication records. Projects records project activity through its transaction-aware operations. Publication uses the commercial document renderer, and Notifications stages decision receipts in the same transaction as the decision.
