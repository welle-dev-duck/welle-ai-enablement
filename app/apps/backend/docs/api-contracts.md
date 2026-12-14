# API contracts

Nest request/response DTOs and controller decorators are the maintained API
contract. `apps/backend/openapi.json` and
`apps/web/src/generated/api.interface.ts` are generated and should be committed
together. Never edit either artifact by hand or copy its fields into another
frontend wire interface.

From the repository root:

```sh
pnpm api:generate
pnpm api:check
```

Both commands compile the backend using its Nest Swagger compiler plugin, export
OpenAPI from that compiled metadata, and generate/check browser types with
openapi-typescript. `api:check` compares in memory and fails for a missing or stale
artifact; it does not rewrite files. No database, Docker, Redis,
application server, environment secrets or model provider is required. The
GitHub Actions workflow checks freshness and type-checks both applications.

The exporter discovers the compiled API controllers instead of maintaining a
second route list. It projects their route, Swagger and parameter metadata onto
inert controller shells, preserving handler names. It does not import AppModule,
instantiate production providers, execute handlers/enhancers/lifecycle hooks,
listen on a port or connect a microservice. Production Swagger and the exporter
share `src/openapi/openapi.config.ts`. Duplicate operation IDs and undocumented
path parameters fail export.

## Backend changes

- Declare response properties and nested DTO classes in `dtos/`. Decorate
  nullable primitives with their explicit type and distinguish optional from
  nullable. Keep runtime values and unions in `*.types.ts` using `as const`.
- Give serializers an explicit response DTO return type and select fields
  deliberately. Sharing/history serializers emit ISO timestamps and whitelist
  recipient, activity and delivery fields; database records are not public
  response schemas.
- Reference the response DTO from the controller's response decorator with the
  actual HTTP status. Nest's default POST success status is 201.
- For generic pagination, `ApiPaginatedResponse` supplies the required `data`
  array schema. The generic base hides `data` from automatic reflection.
- File endpoints declare their real media type and binary body. Workflows expose
  persisted operation state through typed polling endpoints; their provider payloads
  and database-only fields are not browser response contracts.
- Better Auth endpoints continue to use the Better Auth client and are outside
  this generated application contract. Signed storage URLs are transport URLs,
  not ordinary typed JSON requests; their SDK-managed StorageFilesController is
  excluded from the generated application document.

## Web usage

Import `ApiSchema<"SomeResponseDto">` from `lib/api.types.ts` or use the generated
`paths`/`operations` types to select an endpoint body. Feature types may alias or
derive these types. UI state and editable form models can remain local: they are
not additional wire contracts.

The estimating APIs use explicit camelCase DTOs and page-number pagination
(`data`, `total`, `page`, `pageSize`) matching the migrated workspace. Retained
branding/auth contracts preserve their existing field names. Never recursively
rename arbitrary JSON dictionaries or assert that an unknown converted value is
an arbitrary generic type.

The same OpenAPI document generates `src/generated/api.schemas.ts` with Zod
validators. Client forms validate generated request DTO schemas before mutations;
JSON responses are parsed with generated response schemas at the feature boundary.
Better Auth forms use its own client contract and dedicated Zod validation because
those endpoints are outside Nest's OpenAPI document.

Contract drift checking verifies generated artifacts. Real HTTP/browser journeys
verify serializers, validation, authorization and persistence; generation alone
cannot establish runtime behavior.
