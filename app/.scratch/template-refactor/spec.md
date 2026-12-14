# Template refactor roadmap

## Scope

Each milestone has a local implementation spec. The tables track implementation progress and the intended sequencing.

The [architecture review](review.md) records the SOLID, design patterns, modular monolith, TDD, RBAC, capacity and dependency findings.

Development sign-in uses console OTP and requires no cloud email account. Production email provider work is outside this roadmap.

The dependency upgrades, Redis job recovery, branding save fix, and browser timing fix are committed. Existing deployments need the outbox recovery migration that ships with the backend change.

## Architecture specs

| Spec | Implementation | Outcome | Sequencing |
| --- | --- | --- | --- |
| [Edit Quote](../quote-refactor/spec.md) | Done (`00ee9aa`, `ce3b3b6`) | Pure edit decision, direct Drizzle injection, and one transaction for state, version, and audit. | First quote slice. |
| [Recipient and project commands](../quote-commands/spec.md) | Done (`5b9301d`, `ce3b3b6`, `eab6c73`) | Explicit recipient and move methods on the shared quote command provider with the current snapshot, participation, and locking guarantees. | After Edit Quote. |
| [Presentation, storage, and queue interfaces](../feature-interfaces/spec.md) | Done (`090e8cb`, `089404a`) | Narrow read, asset, and registration interfaces bound to existing Nest providers. | Presentation and storage can start independently of the quote write refactor. |
| [Structured AI and browser response interfaces](../provider-frontend-boundaries/spec.md) | Done (`76825f7`) | A provider-neutral summary interface and runtime decoding through generated frontend schemas. | AI and browser work can land independently. |
| [Portable starter and optional examples](../portable-starter/spec.md) | Removed | Use this repository directly as the template. | — |
| [Modular monolith ownership](../modular-monolith/spec.md) | Done (`984146d` and follow-ups) | One owner per table, typed cross-module operations, and CI enforcement. Projects and Quotes each handle single-item and bulk mutations in the same service. Migration `0018` moves deletion cancellation to Queue. | For existing deployments, pause old API writers before applying `0018` and resume with the matching build. |

## Operations and verification specs

| Spec | Implementation | Outcome | Sequencing |
| --- | --- | --- | --- |
| [Worker isolation and queue operations](../worker-operations/spec.md) | Done (`e10d852`) | Dedicated capacity for short and long-running work, queue-aware recovery, retention, and operational signals. | Preserve existing routing and durable state through the transition. |
| [CI and dependency maintenance](../ci-dependency-maintenance/spec.md) | Implemented (`f96af80`, `7adcc05`), hosted acceptance pending | Workflow lint, local checks and failure probes passed. The hosted runner still needs to produce its artifacts and validate teardown. | Can start alongside Edit Quote. |
| [Capacity and replica readiness](../capacity-replica-readiness/spec.md) | Implemented, target acceptance pending | Shared quotas passed two-process tests (`684f10f`). The mixed-load runner passed its local smoke. The chosen server, traffic targets, and production edge need their own run. | Benchmark on the intended server and verify its actual proxy topology before adding replicas. |

## Shared patterns

Inject the existing Drizzle provider into feature services and keep transaction ownership with the service that performs the write. Share cohesive operations where their guarantees repeat. Expose cross-feature operations through narrow interfaces that describe observable behavior, errors, and transaction guarantees. Manage shared lifecycles in Nest, reuse the existing instance for aliases, and keep mutable execution state scoped to a run. Revisit an Abstract Factory when a second provider makes coordinated component families necessary.
