# 01: Versioned catalog

**What to build:** Let an author update the two pilot courses in Git and let existing buyers open the revised courses from their libraries.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Welle Courses stories:** 1, 2, 3, 10, 28, 42, 63, 65

## Acceptance criteria

- [ ] Synchronize versioned metadata to PostgreSQL. Repeating the same import leaves one version. A malformed revision leaves the last working catalog visible.
- [ ] Assign stable UUIDv7 identities to courses, chapters, lessons and assessments. Reconcile existing orders, batches and licenses before switching lookups away from slugs.
- [ ] Show the Hungarian syllabus, duration, prerequisites, language and net price before login. Keep protected content out of the catalog.
- [ ] Change a title, slug and ordering in a test revision. Verify through Playwright that existing access, unused links and original purchase amounts survive. Test an upgrade from the pilot database.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
