# 24: Full course journeys

**What to build:** Make both complete pilot curricula available to licensed learners and prove that the hosted and standalone workshop journeys coexist.

**Blocked by:** 17 Certificates, 19 Introductory course — first half, 20 Introductory course — second half, 22 Engineering chapters 3–4, 23 Engineering chapters 5–6

**Status:** resolved

**Welle Courses stories:** 1, 2, 3, 4, 28, 29, 31, 32, 33, 42, 44, 46, 47, 48, 49, 63, 64, 65, 72

## Acceptance criteria

- [x] Publish internally a 20–25 lesson, 90–120 minute beginner course and six Engineering chapters with 61 lessons. Validate all content, assessment and media references and the provisional net prices of 9 900 Ft and 30 000 Ft.
- [x] Complete both courses from a personal purchase and a team claim on one account. Verify independent progress, requirements, retry behavior, cross-device resume and two verifiable PDFs.
- [x] Reorder a lesson and add new material. Show the new work separately while preserving prior progress, completions and dated certificates.
- [x] Run desktop and mobile Playwright coverage and the offline course checks. Verify the original workshop runs without a server and the public six-lesson offer and inquiry flow are unchanged.
- [x] If this ticket introduces a NestJS backend module, follow the Customers, Projects and Quotes examples. Match their folder layout and provider wiring, use thin controllers with validated DTOs, keep business rules in services and Drizzle queries in the owning repositories, and expose narrow operations through interfaces and injection tokens where needed. Verify the module with the architecture checks.

## Answer

Published the 24 and 61 lesson curricula only inside the pilot after validating schema references and all media on disk. Verified the two prices, historical certificate URL and PDF after reordering, and a [two-device journey](../../../apps/web/e2e/completion.responsive.spec.ts) with a personal purchase, team activation and two QR-verified certificates. Passed 34 HTTP, 11 browser and 14 offline checks, including a network-disabled file launch.
