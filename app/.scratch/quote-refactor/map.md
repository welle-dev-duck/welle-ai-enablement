# Quote refactor

## Decisions so far

- Start with Edit Quote through `PATCH /api/quotes/:id`. The quote editor and offer preparation share this endpoint. Use the first completed slice to plan recipient changes and project moves.
- Preserve the existing HTTP contract, authorization, conflicts, audit behavior, and quote review and publication behavior during the extraction. Track product behavior changes as separate decisions.
- Model a standalone quote as a Quote without an associated Project. See the [domain glossary](../../GLOSSARY.md).
- Inject Drizzle into `QuoteCommandsService`. It owns the edit, recipient, and move transactions, uses the shared project-before-quote locks, and persists state and audit together. Quote CRUD, bulk changes, presentations, and PDF rendering have their own providers.
- Run a pure domain decision on the locked quote and domain patch. Map typed domain rejections to the current HTTP errors.
- Gate the milestone on domain tests and real PostgreSQL tests for concurrent edits and rollback on audit failure. Preserve autosave in both editors.

## Plan

- [Edit Quote refactor spec](spec.md)
- [Template refactor and production roadmap](../template-refactor/spec.md)
