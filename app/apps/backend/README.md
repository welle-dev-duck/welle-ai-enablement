# Backend

Native ESM NestJS on @nestjs/platform-node, with official @nestjs/drizzle and Better Auth email OTP.

Independent HTTP features live in src/api/<feature>, with controllers/, services/, repositories/, dtos/ and types/. Customers, Projects and Quotes each own their records and share only scoped operations.

Follow the root README for setup. pnpm db:migrate applies migrations; pnpm db:seed runs the non-destructive, idempotent local starter seed. PostgreSQL development port is 5433. No password is seeded.

Swagger: /api/docs; OpenAPI: /api/docs/openapi.json. Better Auth owns /api/auth/*. Custom organization APIs use the current membership guard and its actor context.

See docs/architecture.md, docs/api-contracts.md and docs/best-practices.md.
