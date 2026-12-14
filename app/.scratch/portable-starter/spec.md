# Portable starter and example boundaries

Status: wontfix

Historical specification. The separate generator was removed. Use the repository directly when starting a project.

## Problem Statement

A team starting a new project inherits Welle estimating and AI code along with the reusable stack. Those features are wired into application modules, migrations, generated contracts, the seed, and navigation. The same repository also supports existing Welle databases whose quote history and background jobs need a safe upgrade path.

## Solution

Produce an independently installable core starter from the development repository and keep Welle features available as an opt-in example. Align application composition, migrations, API generation, navigation, and test fixtures with the selected feature set.

## User Stories

1. As a developer cloning the template, I want one installable core output, so that I can start a product without extracting Welle.
2. As a developer, I want core to run with Next.js, NestJS, PostgreSQL, Redis, and configured storage, so that I can reuse the infrastructure.
3. As a developer running locally, I want console OTP and organization setup to work, so that I can sign in without a cloud email account.
4. As an organization member, I want neutral navigation after signing in or switching organizations, so that core routes do not depend on the quote UI.
5. As a developer, I want core to migrate on ordinary PostgreSQL, so that cloning it does not require estimating extensions.
6. As a developer integrating an API, I want generated contracts to describe the installed features, so that generated clients call available endpoints.
7. As a maintainer, I want organization profile and member activity to work with core data, so that organization features remain reusable.
8. As a Welle developer, I want the estimating and AI example to remain runnable, so that I can continue using it as a reference and product workspace.
9. As a Welle user, I want existing Quotes, Recipient snapshots, and Project activity to survive upgrading, so that the split preserves my work.
10. As an operator, I want pending job IDs and delivery markers preserved during migration, so that the split does not lose or duplicate work.
11. As an estimator, I want moving or deleting a Quote to retain the intended effect on its pending work, so that work stays associated with the right Project.
12. As a maintainer, I want separate core and example verification, so that the optional modules do not accidentally become core prerequisites.
13. As a developer reinstalling the example, I want repeatable seeds that preserve edits, so that dev setup stays safe.

## Implementation Decisions

- Use an independently installable core output with opt-in examples as the working distribution default. Share source with the development repository wherever that preserves independent installation and verification.
- Inventory backend modules, database models and extensions, OpenAPI registration, frontend routes and navigation, seeds, and test fixtures before moving them. Treat each output's feature composition as the source for contracts and navigation.
- Put organization profile and account activity in core. Keep estimating activity behind a feature-supplied contribution where the full example needs combined history. Route core organization selection to a neutral screen.
- Keep existing deployed migration history. Give fresh core installations their own baseline and use additive migrations, backfill, and validation before switching existing databases to new ownership.
- Move the estimating association away from queue persistence only after characterizing Project and Quote deletion, quote moves, and recovery of old jobs. Preserve event IDs, leases, delivery and terminal markers, and existing lifecycle semantics while ownership changes.
- Keep console sign-in, storage, and a queue round trip available in the core setup with safe local fixtures.

## Testing Decisions

- Test a clean generated core output using its normal installation, migration, production build, and sign-in entry points. Run on ordinary PostgreSQL with Redis and isolated storage. Exercise organization-scoped reads and writes plus a queue round trip.
- Verify that core routes, navigation, seed, and generated contracts describe the same feature set. Run the full example's existing HTTP and browser journeys independently and run its seed twice.
- Seed a historical database with Quotes, Recipient snapshots, audit history, and pending or terminal events, then migrate forward. Assert moves, deletions, and delivery or recovery outcomes at the application and database seams. Follow the existing historical migration tests.
- Verify CI can reproduce both builds with frozen dependencies and no cloud email or paid AI credentials.

## Out of Scope

A microservice split, removal of the Welle example, rewriting deployed migration history, and new product functionality.

## Further Notes

Start with dependency inventory. Use the Edit Quote transaction and cross-feature interface work where it clarifies module ownership. Validate the output of the migration on a disposable deployment before any upgrade is scheduled.
