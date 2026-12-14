# Keep data ownership with top-level feature modules

Customers, Projects, and Quotes are separate top-level Nest features. Each module declares its own tables and publishes narrow operations for other modules. One PostgreSQL database and migration stream let those operations share a transaction for workflows such as quote moves, where project revisions and quote state must commit together. [Module ownership guide](../../apps/backend/docs/module-ownership.md)

Cross-module foreign keys carry explicit lifecycle agreements. Workflow effects that mutate another module's data go through that owner's operation. This preserves project and quote deletion behavior while assigning outbox mutations to Queue.
