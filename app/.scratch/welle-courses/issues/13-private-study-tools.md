# 13: Private study tools

**What to build:** Save private Markdown notes and bookmarks against a lesson and reopen them on another device.

**Blocked by:** 08 Shared player

**Status:** resolved

**Welle Courses stories:** 29, 38, 60

## Acceptance criteria

- [x] Allow creating, editing and deleting notes and bookmarks, safe Markdown display and a return to the bookmarked passage.
- [x] Keep data isolated by learner, course and lesson across team switches and departures. Team managers and staff receive no routine access to notes.
- [x] Use two browser profiles to verify persistence and isolation. Reject HTTP reads and edits by another learner, including one with the same course license.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Migration 0030 and the Learning module scope study entries to the authenticated learner, licensed course and lesson. All reads and writes include the owner, including after leaving a team. Markdown rendering skips HTML and unwraps links and images. [Study tools](../../../apps/web/e2e/study.responsive.spec.ts) passed on desktop and mobile with independent accounts and a new session. Five Learning HTTP tests, type and architecture checks passed.

Pending edits now require confirmation before navigating away, signing out or switching entries. Deletion also requires confirmation. The browser cases exercise both courses.
