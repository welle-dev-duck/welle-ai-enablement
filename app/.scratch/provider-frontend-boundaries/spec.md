# Structured AI and frontend response interfaces

The structured execution proposal was retired in the CRUD-only template. Generated browser response validation remains in use.

## Problem Statement

A consumer that only needs structured AI output currently depends on a broader agent class and the SDK runner abstraction. On the frontend, some calls assert a response type even though actual JSON reaches the browser at runtime. Both seams make provider and contract failures harder to isolate.

## Solution

Start with todo summaries and expose only a structured-execution capability. On the browser side, use the existing generated schemas to validate returned JSON before feature code consumes it.

## User Stories

1. As a user, I want a valid summary to complete and be saved, so that I can view it later.
2. As a user, I want invalid model output to use the existing failure path, so that malformed data never appears as a saved summary.
3. As a user, I want cancellation to reach the executing model, so that abandoned work stops within the existing execution rules.
4. As an operator, I want unconfigured and failed providers to map to meaningful existing outcomes, so that a failed run can be diagnosed.
5. As an operator, I want retry of paid AI work to remain explicit, so that transport recovery does not repeat a provider call after the durable claim.
6. As a maintainer, I want a structured-execution interface that accepts only the inputs the consumer needs, so that the SDK remains an adapter detail.
7. As a maintainer, I want concurrent runs to have separate budgets and cancellation state, so that one run's limits do not affect another.
8. As a maintainer, I want a deterministic fake to satisfy the same observable contract, so that tests cover failure paths without live model calls.
9. As a browser user, I want valid API responses to continue to work in feature screens, so that added decoding preserves the normal journey.
10. As a browser user, I want malformed success responses to surface as errors, so that corrupted data does not silently enter the UI.
11. As a browser user, I want cancellation and existing API errors preserved, so that navigation and feedback stay predictable.
12. As a maintainer, I want to reuse generated schemas at JSON boundaries, so that the UI and backend share one response contract.
13. As a maintainer, I want existing binary, empty, and streaming responses to retain their own handling, so that schema decoding applies only where it fits.

## Implementation Decisions

- Start with the summary command and bind a narrow structured-execution capability through a token. The adapter owns the SDK runner and provider transport, validates output, carries the abort signal, and preserves usage accounting.
- Preserve summary timeouts, durable claims, persisted outcomes, and explicit retry through the existing job API. Keep per-run mutable state and limits inside one execution.
- Characterize chat and document extraction during the inventory. Preserve their existing API and SSE contract while the summary path is extracted. Consider additional capabilities as their needs become concrete.
- Inventory frontend JSON calls that trust a type assertion. Start with the branding upload target and follow the existing workspace and agent client pattern of parsing unknown JSON with generated schemas.
- Reuse the existing HTTP client and feature APIs. Consolidate common fetch-and-parse behavior where multiple clients use the same contract. Preserve cache behavior, abort signals, non-success responses, and the dedicated paths for empty, PDF, and SSE bodies.

## Testing Decisions

- Run tests through summary creation and the existing job result interface, with real PostgreSQL and Redis and the deterministic model adapter. Cover success, invalid output, failure, cancellation, and transport recovery after a durable claim.
- Use a shared behavior suite for the structured adapter and its fake where they guarantee the same result and errors. Verify independent run budgets by exercising two runs.
- Use browser-client contract tests at the actual feature API function with substituted fetch responses, covering valid JSON, malformed success, API errors, and cancellation. Treat the existing workspace and agent clients as prior art.
- Run generated contract, frontend unit, and production build checks. Re-run the existing agent browser journey for chat and summary compatibility.

## Out of Scope

A new model provider, AI model or prompt changes, a framework-wide rewrite of the agent inheritance tree, and API contract changes. An Abstract Factory belongs to a later multi-provider requirement.

## Further Notes

The AI and browser slices can be delivered independently. Keep provider clients under Nest lifecycle management and execution state scoped to a run.
