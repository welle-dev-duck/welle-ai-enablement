# Portable starter implementation map

Historical implementation map for the removed generator.

## Inventory

| Surface | Shared core | Welle examples |
| --- | --- | --- |
| Backend HTTP | Better Auth, organization profile and members, branding and storage, throttling | Customers, projects, quotes, quote presentation and PDF, enclosed AI agent |
| Jobs | Outbox, job registry and console OTP | Summary jobs, provider usage, quote and project work references |
| PostgreSQL | Auth, profile, member activity, branding, upload intents and outbox | Estimating records and audit, project and quote work links, agent records and usage |
| Frontend | Sign-in, organization settings, profile, account and team | Estimating directories and editors, enclosed agent, and Welle marketing and example pages |
| Contracts and tests | Compile from the core composition and run core startup, sign-in, storage, and tenant checks | Keep published contracts and the example HTTP and browser suites |

Keep the existing migration journal for examples. Generate the fresh core baseline against the core model exports and verify it on ordinary PostgreSQL. Separate existing outbox associations through a forward migration before generating core.
