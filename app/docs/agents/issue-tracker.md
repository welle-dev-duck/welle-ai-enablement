# Issue tracker: Local Markdown

Specs and issues live in `.scratch/<feature>/`.

- Store the feature spec as `spec.md`.
- Store implementation tickets separately as `issues/NN-<slug>.md`, starting at `01`.
- Record triage state in a `Status:` line using `triage-labels.md`.
- Append discussion under `## Comments`.
- To publish work, create or update its local Markdown file; no remote issue is required.
- To fetch work, read the referenced local file.

For wayfinding, use `map.md` for Notes, Decisions-so-far and Fog. Child tickets carry `Type:`, `Status: claimed` or `Status: resolved`, and optional `Blocked by: NN, NN`. Claim an unblocked ticket before working; resolve it with an Answer and a link in the map.
