# Backend architecture

AppModule composes the Drizzle connection, authentication, rate limiting, and the organization, branding, customer, project, and quote features. Controllers bind routes, services own business rules and transactions, and repositories own their tables. Features coordinate through typed injection tokens. [Module ownership](module-ownership.md)

Better Auth authenticates each request. RequireActiveOrganization checks membership and supplies the actor. Tenant-owned queries apply the actor's organization scope. Native NodeAdapter serves production, signed storage, and the HTTP test harness.

Quotes own manually edited positions and immutable published documents. Optimistic versions prevent stale writes. Projects owns participant links and supplies batched reads for related customers. The dashboard reads the feature collection endpoints using UUIDv7 cursor pagination.

Notifications stage outbox records in the same transaction as the domain change. The dispatcher and BullMQ use the outbox UUIDv7 to deliver and recover work. Storage owns signed keys and temporary upload intents. [Queue operations](queue-operations.md)
