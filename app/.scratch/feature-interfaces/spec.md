# Presentation, storage, and queue interfaces

Status: ready-for-agent

## Problem Statement

Templates are harder to reuse when a feature must import an entire service to read one thing or register a job. Presentations currently depend on concrete quote, organization profile, and branding services. The broad storage interface also lets a valid implementation omit byte reads, so a presentation can silently lose its logo capability.

## Solution

Expose narrow feature interfaces through Nest injection tokens. Give presentation assembly only the read capabilities it needs, make bounded asset reads a required capability for document branding, and give features a registration-only queue interface.

## User Stories

1. As an estimator, I want the same document content and totals after the refactor, so that I can keep presenting offers.
2. As an estimator, I want the Recipient snapshot in every render, so that the printed offer uses the intended recipient details.
3. As an organization owner, I want previews to use my profile and branding defaults, so that generated documents still match my business.
4. As an organization owner, I want an unsaved logo preview to respect ownership and expiry, so that previewing a draft does not expose another organization's asset.
5. As an estimator, I want a missing logo to follow today's logo-free behavior, so that my document can still render.
6. As a maintainer, I want storage failures to keep their existing error handling, so that provider outages stay distinguishable from ordinary missing assets.
7. As a maintainer, I want Local and S3 storage to meet the same bounded-read contract, so that either configuration supports rendering.
8. As a presentation maintainer, I want a quote projection with only required commercial fields, so that rendering stays independent of quote commands.
9. As a feature maintainer, I want a registration-only queue capability, so that feature code cannot accidentally invoke unrelated jobs.
10. As an operator, I want duplicate and unsupported job kinds to surface through current behavior, so that misconfiguration remains diagnosable.
11. As a maintainer, I want two injection tokens addressing the same provider to share its lifecycle, so that interface segregation does not start duplicate runtime components.
12. As a tester, I want to run the real presentation assembler with narrow test doubles, so that presentation rules can be checked without setting up a database for each case.

## Implementation Decisions

- Define tenant-scoped quote, business-profile, and document-branding read projections. Let their owning modules export narrow tokens backed by existing providers. Presentations receives those capabilities and keeps its output shape and authorization.
- Leave logo purpose, organization, and expiry validation with document branding. Give the document path a required bounded-byte read. Keep signed downloads and upload-intent operations under the existing storage owners.
- Normalize missing-object handling across Local and S3. Preserve the existing behavior for absent assets, oversized content, and provider failures.
- Bind related interfaces using Nest's existing-provider aliasing when they address the same provider and lifecycle.
- Export job registration to feature modules. Keep handler execution within the queue module and preserve duplicate detection and existing payload validation.
- Migrate presentation reads first, prove the asset reader contract next, then update queue registration callers. Keep current HTTP and queue contracts throughout.

## Testing Decisions

- Use presentation HTTP and PDF journeys as the highest seam. Verify visible content and totals, tenant scope, archived state behavior where applicable, persisted logos, and preview isolation.
- Test assembly through its public interface backed by the three read capabilities. Assert the resulting document projection instead of calls to each implementation.
- Run a common bounded-read contract suite against isolated Local and S3-compatible storage, covering exact bytes, missing objects, size limits, and error translation. Test tenant isolation through the actual preview route.
- Use existing job integration tests to prove that a registered handler executes in the real worker. Exercise duplicate registration and unknown kind behavior at their exposed seams.

## Out of Scope

New presentation designs, provider migrations, a generic CRUD repository, new storage products, and changes to queue routing or retry policy.

## Further Notes

Existing HTTP and PDF tests provide prior art. The presentation and storage slices can run alongside Edit Quote while they use the existing read behavior.
