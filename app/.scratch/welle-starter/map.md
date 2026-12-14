# Welle starter implementation

## Notes

Implemented locally on codex/welle-starter, based on template commit 5e5bf1b7f03cad39595663659743ea62105ddc28.
The current template scope and local setup are documented in the [root README](../../README.md).

## Decisions so far

- marktpreis governs UI, domain, infrastructure, authorization and folder roles.
- Preserve Billing as a display-only page; no subscription provider exists in the supplied template.
- Keep full domain schema shapes; expose bounded CRUD rather than the complete quotation workflow.

## Work

- [Foundation and UI](issues/01-foundation.md)
- [Validation](issues/03-validation.md)

## Fog

No open scope decisions. Production email delivery remains deployment configuration.
