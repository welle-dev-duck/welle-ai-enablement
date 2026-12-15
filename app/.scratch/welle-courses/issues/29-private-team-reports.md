# 29: Private team reports

**What to build:** Let owners and administrators review team-funded training while respecting the visibility explained before activation.

**Blocked by:** 06 Claim review, 16 Completion

**Status:** ready-for-agent

**Welle Courses stories:** 21, 29, 54, 58, 59, 60, 61, 62

## Acceptance criteria

- [ ] Show purchased, used and remaining counts including claims by external and former members. Show individual rows only for current members who claimed the course through that team.
- [ ] Restrict each row to permitted learner identification, overall progress, status, last activity under that team and completion. Exclude notes, code, answers, attempt details and other teams.
- [ ] Filter by course and status. Verify with two teams, an outsider and a former member that removal ends individual visibility immediately while totals remain accurate. Test denied requests through HTTP.
- [ ] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.
