# Recipient and project commands

Status: ready-for-agent

## Problem Statement

Recipient edits, Project moves, preparation, and duplication share infrastructure inside the quote service. Their business behavior differs. A refactor that treats them as one write risks mixing up the saved Recipient snapshot, the linked Customer, and Project participation. Moving a Quote also affects locks, versions, audit, and dependent job state.

## Solution

Extract Change Recipient Snapshot and Move Quote as separate commands after Edit Quote establishes the transaction pattern. Keep the existing public routes and let each command describe its domain decision and transaction guarantees.

## User Stories

1. As an estimator, I want to edit a Recipient snapshot independently, so that I can correct the printed offer without changing a saved Customer.
2. As an estimator, I want a partial snapshot patch to preserve omitted fields, so that I can correct a single detail safely.
3. As an estimator, I want existing review rules to apply after editing a snapshot, so that the Quote's status remains meaningful.
4. As a Customer maintainer, I want a Customer edit to leave saved snapshots independent, so that previously prepared offers preserve their printed details.
5. As an estimator, I want to move a prepared Quote to another Project, so that I can correct its assignment.
6. As an estimator, I want that move to keep the snapshot and Customer link, so that moving the Quote leaves its recipient intact.
7. As a Project manager, I want an applicable Customer to become a destination participant when the Quote moves, so that the destination reflects the existing relationship.
8. As an estimator, I want a same-Project move to retain the current result, so that a repeated selection avoids extra history.
9. As an estimator, I want preparation to assign the first Project for a standalone quote, so that the current workflow stays available.
10. As an organization member, I want foreign and archived Projects rejected through their current responses, so that moving never crosses a tenant or bypasses archival rules.
11. As an estimator editing concurrently, I want stale moves and edits to conflict, so that incompatible changes are visible.
12. As a maintainer, I want deterministic lock ordering across Projects, Customers, and Quotes, so that overlapping moves finish safely.
13. As a maintainer, I want the move, related versions, outbox references, and audit to commit together, so that pending work follows the intended Quote.
14. As an estimator duplicating a Quote, I want the existing copy rules and new position and fact identities, so that the duplicate can evolve independently.

## Implementation Decisions

- Keep the current recipient PATCH and move POST contracts and verified organization actor. Retain the current snapshot mapping, trimming, review reset, state mapping, and audit metadata for recipient edits.
- Let the recipient service own its Drizzle transaction and reuse Edit Quote's lock and version checks. Keep recipient edit rules inside their own domain operation.
- Give Move Quote its own command method and Drizzle transaction. Discover the source under tenant scope, lock distinct Projects in sorted ID order, follow the current Customer-before-quote order, then lock the Quote and validate its association and version.
- Preserve the existing standalone move conflict, same-Project no-op, source and destination archive handling, snapshot and Customer link, and destination participation behavior.
- Keep the Quote update, both Project versions, linked outbox reassignment, and move audit in one transaction. When supported data needs a new identity, generate UUIDv7 through the repository's existing mechanism.
- Characterize prepare and duplicate while tracing shared rules. Preserve their current selection, snapshot copy, and identity behavior. Review them as separate extraction candidates after the two in-scope commands.

## Testing Decisions

- Prefer the existing HTTP tests with real PostgreSQL. Assert persisted snapshots, linked Customer IDs, participants, versions, and audit outcomes alongside status and response compatibility.
- Test partial edits, Customer changes after snapshot capture, absent or foreign destination, archived Projects, same-Project moves, and standalone preparation.
- Exercise overlapping opposite-direction moves and a competing edit and move at the same Quote version. Assert successful completion or the agreed stale response and consistent database state.
- Force a late audit or outbox write failure. Assert that the Quote, Project versions, destination participants, and pending work retain their original state.
- Re-run the prepare, duplicate, delete, and quote editor journeys. Check generated API contracts.

## Out of Scope

Changes to quote lifecycle policy, merging preparation and duplication into the move command, new API endpoints, and schema portability changes.

## Further Notes

Depends on the confirmed Edit Quote slice. Extract the recipient command first, then the move command. Use the existing estimating integration tests as prior art for recipient independence, moves, and copies.
