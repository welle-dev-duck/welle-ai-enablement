# Welle foundation and application UI

Type: implementation
Status: resolved

## Answer

Ported current Welle UI, OTP, organization/personal/team/business/branding settings and domain CRUD into the separate template clone. Replaced Express/manual Drizzle/RabbitMQ with the native NodeAdapter, official Nest Drizzle and BullMQ/Redis. Retained Billing. Added non-destructive starter seeding and isolated development/test ports.

See [setup](../../../README.md) and [validation](../verification.md).
