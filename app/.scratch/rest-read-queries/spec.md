# Reusable filters and includes for REST reads

Status: ready-for-agent

## Public contract

Use the existing `qs-esm` transport for Payload-style `where` filters. Add a comma-separated `include` parameter for relations. Collection reads accept either or both alongside the existing UUIDv7 `cursor`, `before`, and `limit` parameters. Detail reads can opt into `include` using the same rules.

```ts
import { stringify } from "qs-esm";

const query = stringify(
  {
    where: {
      and: [
        { createdAt: { greater_than_equal: "2026-01-01T00:00:00Z" } },
        {
          or: [
            { title: { like: "oak flooring" } },
            { "project.customers.name": { contains: "Müller" } },
          ],
        },
      ],
    },
    include: "project.customers,customer",
    limit: 20,
  },
  { addQueryPrefix: true },
);

await fetch(`/api/quotes${query}`);
```

- `where` decides which root records qualify. A dotted field can filter through a relation without including that relation in the response. An included relation returns its own visible records even when the parent matched because of just one of them.
- Existing directory defaults still apply. Use `status=all` when a `where` filter should be evaluated across both active and archived records.
- `include` controls which relations are loaded. `project.customers` implies `project`. Normalize duplicates and load each requested path once. Omitted relations have no response key. A requested to-one relation with no visible record is `null`.
- Use the Payload names `equals`, `not_equals`, `in`, `not_in`, `contains`, `like`, `exists`, `greater_than`, `greater_than_equal`, `less_than`, and `less_than_equal`. Support nested `and` and `or`. Fields in the same object are combined with AND. Preserve the existing array form of `in` and `not_in` and accept Payload's comma-separated form.
- Apply comparisons to numeric fields and dates. Validate booleans, enum values, UUIDv7 IDs, and ISO dates according to the field declaration. `contains` searches for a literal substring, `like` matches all words case-insensitively, and `exists` checks nullability. Escape SQL wildcard characters for both text operators. Accept precise decimal representations when a route exposes a decimal field.
- Each dotted predicate through a to-many path matches if one visible related row satisfies that predicate. Separate dotted predicates can match different related rows. Check a nullable association with its local ID field, such as `where[customerId][exists]=false`. A future need for multiple conditions on the same child can add an explicit relation predicate with its own contract.
- Return HTTP 400 for malformed queries, unknown fields, unsupported operator and field combinations, invalid operands, unknown include paths, and structural limits. Document error paths so REST clients can identify the invalid input.

The filter grammar follows the documented REST format. [Payload query documentation](https://payloadcms.com/docs/queries/overview#rest-api) · [qs-esm](https://github.com/payloadcms/qs-esm)

## Shared modules and feature ownership

| Location                                | Responsibility                                                                                                                                                                                                                |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Shared request DTOs and query utilities | Reuse the existing nested parser. Validate query structure, canonicalize includes, and apply limits once. Reuse the cursor response and request conventions.                                                                  |
| Shared filter compiler                  | Extend the existing Drizzle filter utility with typed operators and bound operands. Compile through a field map supplied by the owning route.                                                                                 |
| Shared include executor                 | Traverse the normalized include tree. Deduplicate IDs and call each declared batch loader once per selected edge. Group children by their parent key.                                                                         |
| Owning feature                          | Declare the endpoint's public filter fields, allowed relations, row visibility, and response DTOs. Its repository supplies the SQL for its own tables. Its existing service wires the owner reads and assembles the response. |
| REST clients                            | Serialize the same object shape with `qs-esm`. Reuse the generated response types and validators. Clear both cursor anchors when filter values change.                                                                        |

Use plain functions for the shared compiler and include executor. A developer adding a route supplies a scoped root query, public field bindings, and batch loaders for the relations the route exposes. Keep cross-feature reads behind existing injected owner capabilities. Give one capability a new method when the consumer needs an owner projection or a batch read.

Apply authorization and tenant scope outside the user-controlled Boolean expression. For relation-based matching, the owning module publishes a scoped projection and the consuming repository composes it with `EXISTS` or an equivalent query. Match and count the same filtered parents before pagination. Apply the cursor comparison only to the page query. Related rows must never duplicate parent rows, alter the parent cursor, or expose a foreign tenant through a match, count, or response.

Load requested relations after trimming the root page to its requested size. Reuse Projects' participant lookup and Customers' batch read. Make the participation read available through Projects for `quotes → project → customers`. Keep filters and includes independently authorized. Skip child queries for an omitted include or empty parent batch.

## Collection expansion

An included collection is a bounded first page. Return its items and pagination metadata so a capped expansion cannot look like the complete collection. Use the same UUIDv7 ordering and forward cursor convention as collection routes. Fetch a bounded slice per parent inside the batch query. Let callers continue through the corresponding scoped collection route. For example, project customers can use `GET /api/projects/:id/customers` with the same list contract, and project quotes can use `GET /api/quotes?projectId=…`.

Use the template's existing limits on query depth, predicate size, list lengths, and parent page sizes as the starting point. Start with two include levels, up to three distinct paths after normalization, and ten children per included collection per parent. Document these initial limits and confirm the query budget against the real endpoints. Keep them shared defaults that an owner can tighten. A future route can expose a longer path by recording its batch and pagination behavior first.

## Implementation order

1. **Extend filters.** Add typed validation and operators to the existing parser and compiler. Bind public fields on Projects, Customers, and Quotes. Cover the remaining cursor lists, including project audit and member activity, with their own field maps. Keep quick search and feature-specific filters working and combine them with `where` using AND.
2. **Prove dotted filtering.** Implement `projects → customers.name` and `quotes → project.customers.name` through owner projections. Verify filtered counts, mixed AND and OR clauses, and cursor traversal with several qualifying related rows. Keep this usable independently of includes.
3. **Prove includes.** Implement `projects → customers` and `quotes → project`, `quotes → project.customers`, and `quotes → customer`. Test multiple paths in one call, duplicate paths, an implied ancestor, and a collection with more rows than the embed cap. Add the scoped project-customer collection for continuation. The quote's live customer and a project's participants remain separate relationships.
4. **Migrate existing readers.** Update the web project table and offers views to request the relations they display. Where a screen needs the full relation for an edit, keep its existing detail contract or use the scoped paginated collection. Make list includes opt-in after updating known callers. If a separate client consumes the existing list shape, keep a compatibility window or version that response before removing implicit fields. Regenerate OpenAPI and web validators.
5. **Publish the extension recipe.** Document supported fields, operators, relation paths, limits, and examples beside the existing REST API conventions. Show the definition for one new read route. Verify simple routes use the same compiler and pagination without adding an include loader when they have no exposed relations.

## Acceptance checks

- An unexpanded read runs no display-only relation queries. A page with many projects or quotes uses one owner batch per requested edge, independent of the number of parent records.
- Both qs-esm forms of list operands work. The existing JSON `where` query form continues to deserialize. Invalid scalars, unknown fields, unknown paths, excess nesting, and excess query parameters fail without silently weakening the filter.
- Filters through a relation work with and without requesting its expansion. Multiple matching children produce one parent result and one count. `cursor` and `before` traverse the same filtered set.
- A request cannot discover another tenant's customer, project, or quote through a filter, include, cursor, or total count. A forbidden relation follows the owner module's permission policy even when used only for matching.
- Nested collection previews advertise continuation. The updated project, customer, quotes, and organization activity screens work with the generated contracts.
- Run the existing filter unit tests, PostgreSQL HTTP tests, browser suite, and the type, architecture, and API contract checks.
