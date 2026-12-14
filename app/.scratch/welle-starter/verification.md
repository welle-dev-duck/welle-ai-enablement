# Verification

Validated on 12 November 2026.

## Automated checks

- Backend unit tests: 73 passed across 18 files.
- Frontend unit tests: 5 passed across 2 files, including split UTF-8/CRLF SSE framing and incomplete-stream detection.
- HTTP integration tests: the full 27-case suite passed across 10 files. The final 5-case agent rerun also passed, including an added bounded-lookup check (28 distinct passing HTTP cases). Tests use owned disposable PostgreSQL databases and isolated Redis namespaces.
- Backend/frontend production builds passed.
- Type checking and lint passed with no lint warnings.
- Generated OpenAPI/browser contracts verified: 38 paths, 88 schemas.
- Architecture audit found no violations or runtime import cycles.
- Translation-key audit and development/test Compose configuration checks passed.
- Agent integration retained real SDK execution, tools, HTTP, auth, database and queues. Only the external model provider was replaced.
- Added a Playwright journey and teardown for future CI use. That suite was type-checked but not executed in this session; browser interactions below were verified through Computer Use.

The new SQL migrations were applied during disposable-database tests. Composite FK indexes are created before dependent FKs. Message positions are allocated under the conversation lock and are independent of UUIDv7 sort order.

## Browser verification

- Signed into a disposable existing account through email OTP.
- Agent created a task through the actual SDK tool loop and showed its persisted activity.
- Reopened saved conversation history.
- Created and edited a task manually and changed completion state.
- Observed queued summary status advance from Waiting to Ready.
- Confirmed the retained Free/€0 Billing page and its empty payment/invoice sections.
- Created a manual calculation and opened its existing position editor.
- Inspected 390px, 768px and 1440px layouts; phone/tablet document widths matched their viewports without horizontal page overflow.

## Visual assessment

The existing Welle brand, fonts, shell, green action color and components were preserved as explicitly requested; no new art direction was drawn. The conversation and editable tasks carry the screen's primary job. Columns share the canvas edges, surfaces remain quiet, empty states show real absence, and navigation folds on smaller screens. There are no charts, fabricated metrics or decorative KPI tiles. Tool activity uses readable localized action/state labels.

## Limits

No paid Mistral request was made. The browser provider returned deterministic fixture text, so these checks establish the application/runtime integration rather than live model quality. Email delivery remains logging-only. Billing has no payment integration. The complete product-only quotation workflows and newer standalone demo operations are excluded by the agreed starter scope.

The original source working tree retained its pre-existing 545 tracked changes; implementation took place only in the separate clone and task notes.
