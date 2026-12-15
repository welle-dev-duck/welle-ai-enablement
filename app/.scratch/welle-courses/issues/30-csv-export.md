# 30: CSV export

**What to build:** Let an authorized manager download the same permitted and filtered results shown on screen.

**Blocked by:** 29 Private team reports

**Status:** ready-for-agent

**Welle Courses stories:** 54, 58, 60, 61, 62

## Acceptance criteria

- [ ] Apply the same active team, current membership, course and status rules across all matching pages. Recheck permissions at download time.
- [ ] Produce a spreadsheet-readable CSV with Hungarian headings, correct quoting and safe treatment of user-entered values. Never expose private fields or rows hidden from the report.
- [ ] Compare a real browser download with filtered results across pages. Test a revoked manager, a recent departure, a cross-team request and an empty export via HTTP.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
