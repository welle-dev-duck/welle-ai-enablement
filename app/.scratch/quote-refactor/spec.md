# Edit Quote

Status: ready-for-agent

Confirmed on 6 December 2026.

## Problem Statement

The quote editor and offer preparation share a quote save endpoint. Changing a quote edit rule currently requires working in code that also owns queries, concurrent writes, and the audit log. Future projects need an example of a versioned write with clear interfaces and independently testable business rules.

## Solution

Extract Edit Quote as a single vertical slice. Keep both editors on the existing endpoint and move the edit decision into a pure domain operation. The application service injects Drizzle directly, applies the edit to the locked Quote, and commits the audit entry with it.

## User Stories

1. As an estimator, I want to save a standalone quote before I choose a Project, so that I can start calculating immediately.
2. As an estimator preparing an offer, I want the same save behavior on a project-linked Quote, so that I can keep editing after assigning a Project.
3. As an estimator, I want an omitted Recipient snapshot to retain its saved value, so that editing the title preserves recipient details.
4. As an estimator, I want an explicit null snapshot to clear it, so that I can remove recipient details deliberately.
5. As an estimator, I want unknown quantities and unit prices to remain distinct from zero, so that incomplete work is represented accurately.
6. As an estimator, I want my existing quote positions to retain their source facts and basis, so that editing commercial details preserves their origin.
7. As an estimator, I want to remove a position by omitting it from a supplied position list, so that the saved list matches the editor.
8. As an estimator, I want the current validation for position identities and fact revisions, so that a malformed edit cannot overwrite unrelated data.
9. As an estimator, I want review and status to follow existing completeness rules, so that preparing and reviewing a Quote behave consistently.
10. As a colleague editing the same Quote, I want one edit to win when two of us save the same version, so that I can resolve the rejected change.
11. As a Project owner, I want an edit of an archived Project's Quote to return the established conflict, so that archive rules apply during autosave.
12. As an organization member, I want another organization's quote ID to return the established missing-resource response, so that my workspace remains isolated.
13. As an operations maintainer, I want failure to write the audit entry to roll back the edit and version, so that the quote and its history agree.
14. As a maintainer, I want a typed edit rejection to map to the existing HTTP status and message, so that both editors show the same feedback.
15. As a template maintainer, I want the edit service to use the existing Drizzle provider and shared lock operation, so that I can see the write and audit guarantees in one place.

## Implementation Decisions

- Keep the existing Edit Quote HTTP contract at PATCH /api/quotes/:id, including the active-organization guard, validated actor, DTOs, response fields, and error mapping. The two editors continue to use it.
- Map validated input to a domain patch that preserves field presence. The pure operation receives the locked Quote's editable state and returns an approved change or typed rejection. Move HTTP-specific error translation out of this domain path.
- Inject the existing Drizzle provider into the application service. The service receives the verified actor, Quote ID, expected version, and domain patch. It owns the transaction and invokes the pure decision synchronously against the locked Quote.
- Find the Quote within the organization, lock its associated Project first when present, check archive rules, then lock the Quote and recheck Project association and version. Share the existing lock protocol with the other quote writers.
- Apply the accepted edit, increment the version once, and insert the existing quote-updated audit entry in the same PostgreSQL transaction. Return the committed quote projection for the existing response mapping.
- Preserve position identity, source links, origin and basis metadata, existing fact-set and description rules, numeric precision, and the difference between omission and explicit null.
- When reviewed is omitted, recompute it from completeness, including title-only edits. An attempted review of an incomplete Quote keeps the current rejection. A project-linked Quote saves as prepared. A standalone Quote saves as reviewed or draft according to the same rule, including for previously stored states.
- Preserve the version increment and audit entry for a patch with only the expected version. The current schema supports the slice.

## Testing Decisions

- Start from the existing quote HTTP journeys. Characterize standalone and linked saves, explicit null, field omission, status mapping, version-only edits, metadata preservation, stale versions, archive conflicts, and cross-organization lookup.
- Exercise the pure decision with plain domain data for field presence, rejection, completeness, precision, and metadata rules. Assert outcomes and reasons rather than which helpers ran.
- Use the existing HTTP suite and real PostgreSQL for two overlapping edits at one version. Assert one success, one conflict, the winning stored fields, one version increment, and one audit entry.
- Force an audit write failure after the update within the real transaction. Assert that the response reports failure and PostgreSQL retains the original fields, version, and audit history.
- Smoke-test the existing save controls in both browser editors, including persistence after reload and using the returned version for the next save. Run the existing unit, HTTP, browser, type, lint, architecture, and generated contract checks.

## Out of Scope

Recipient association and project move extraction, review or publication rule changes, new HTTP fields, schema changes, and generalized repositories for other features.

## Further Notes

Characterize the route, extract the pure decision, wire the Drizzle-backed service, prove concurrency and rollback, then verify both editors. This is the first architecture slice. Use its results to inform the recipient and move specs.
