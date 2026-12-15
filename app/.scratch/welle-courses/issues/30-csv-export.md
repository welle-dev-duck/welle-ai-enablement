# 30: CSV export

**What to build:** Let an authorized manager download the same permitted and filtered results shown on screen.

**Blocked by:** 29 Private team reports

**Status:** resolved

**Welle Courses stories:** 54, 58, 60, 61, 62

## Acceptance criteria

- [x] Apply the same active team, current membership, course and status rules across all matching pages. Recheck permissions at download time.
- [x] Produce a spreadsheet-readable CSV with Hungarian headings, correct quoting and safe treatment of user-entered values. Never expose private fields or rows hidden from the report.
- [x] Compare a real browser download with filtered results across pages. Test a revoked manager, a recent departure, a cross-team request and an empty export via HTTP.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Added a private UTF-8 CSV using the same membership checks and filters as the paginated report. The [download test](../../../apps/web/e2e/reports.spec.ts) compared both displayed pages to one file. HTTP tests covered a revoked manager, departure, external users, another team, an empty file, delimiters, quotes and spreadsheet formulas.

The displayed team ID is checked against the session for every report and export. A switched session cannot download a different team’s CSV from a stale screen.
