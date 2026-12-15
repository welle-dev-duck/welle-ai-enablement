# Welle Courses

## Decisions so far

All 37 tickets are resolved. The answers retain their original release context. Revision 16 uses per-course grading versions, restores the Engineering milestones and requires successful issuance before public verification. See [completion](issues/16-completion.md#answer) and [the local pilot guide](../../README.md).

- [01 · Versioned catalog](issues/01-versioned-catalog.md#answer) — Resolved. The two pilot courses ship in a single atomic revision.
- [02 · Account continuity](issues/02-account-continuity.md#answer) — Resolved. Changing a verified address preserves the same account, licenses and orders.
- [03 · Personal workspace](issues/03-personal-workspace.md#answer) — Resolved. Personal orders share a private workspace keyed by the buyer’s UUIDv7.
- [04 · Checkout recovery](issues/04-checkout-recovery.md#answer) — Resolved. Reloading an interrupted checkout retrieves the existing receipt by buyer and request ID.
- [05 · Team billing](issues/05-team-billing.md#answer) — Resolved. Active-team billing, owner approval, administrator requests and independent purchases tested.
- [06 · Claim review](issues/06-claim-review.md#answer) — Resolved. Read-only activation review, account switching, reporting disclosure and claim rollback verified.
- [07 · Development examples](issues/07-development-examples.md#answer) — Resolved. Development examples isolated from learner routes, navigation, activity and API operations.
- [08 · Shared player](issues/08-shared-player.md#answer) — Resolved. Protected, responsive player and stable lesson links for both courses.
- [09 · Resume learning](issues/09-resume-learning.md#answer) — Resolved. Synchronized passage position, lesson completion and new material indicators.
- [10 · Reading modes](issues/10-reading-modes.md#answer) — Resolved. Three views share the current passage and glossary focus returns to the selected term.
- [11 · Private materials](issues/11-private-materials.md#answer) — Resolved. Private video, prompts and downloads with expiring learner-bound URLs.
- [12 · Narration](issues/12-narration.md#answer) — Resolved. Voice-specific timelines, protected audio and saved listening positions.
- [13 · Private study tools](issues/13-private-study-tools.md#answer) — Resolved. Private Markdown notes, editable bookmarks and passage navigation.
- [14 · Engineering practice](issues/14-engineering-practice.md#answer) — Resolved. Private practice results, safe per-case feedback and worked solutions.
- [15 · Assessment attempts](issues/15-assessment-attempts.md#answer) — Resolved. Private versioned scoring, diagnostic separation and retry-safe assessment history.
- [16 · Completion](issues/16-completion.md#answer) — Resolved. Versioned requirements and a unique completion based on trusted results.
- [17 · Certificates](issues/17-certificates.md#answer) — Resolved. Branded private PDFs, public QR verification and dated credentials in the account menu.
- [18 · LLM demonstrations](issues/18-llm-demonstrations.md#answer) — Resolved. Three resettable Hungarian interactive demos with licensed examples.
- [19 · Introductory course — first half](issues/19-introduction-first-half.md#answer) — Resolved. Twelve narrated Foundations lessons with diagnostics and quizzes for four chapters.
- [20 · Introductory course — second half](issues/20-introduction-second-half.md#answer) — Resolved. Twenty-four narrated introductory lessons, approval practice, prompts, quiz gates and final assessment.
- [21 · Engineering chapters 1–2](issues/21-engineering-chapters-1-2.md#answer) — Resolved. First twenty Engineering lessons imported from the standalone course, with private original narration.
- [22 · Engineering chapters 3–4](issues/22-engineering-chapters-3-4.md#answer) — Resolved. Engineering chapters 3 and 4 retain the original lesson keys and context activities.
- [23 · Engineering chapters 5–6](issues/23-engineering-chapters-5-6.md#answer) — Resolved. The original Engineering post-assessment and final project are available privately.
- [24 · Full course journeys](issues/24-full-course-journeys.md#answer) — Resolved. Both private curricula now show the full lesson count. Publishing rejects missing media.
- [25 · Invitations](issues/25-invitations.md#answer) — Resolved. Team invitations use the auth host and return to the selected team.
- [26 · Join requests](issues/26-join-requests.md#answer) — Resolved. A team code starts a reviewable application. Only an eligible manager can decide it.
- [27 · Team departures](issues/27-team-departures.md#answer) — Resolved. Leaving and removing a member clear stale team selections without reclaiming course seats.
- [28 · Team ownership](issues/28-team-ownership.md#answer) — Resolved. Transfer promotes the recipient and makes the previous owner an administrator. Closure retains receipts and licenses.
- [29 · Private team reports](issues/29-private-team-reports.md#answer) — Resolved. Reports separate total capacity from current members’ progress and support course and status filters.
- [30 · CSV export](issues/30-csv-export.md#answer) — Resolved. The CSV includes every permitted row across matching pages with Hungarian headings.
- [31 · Staff support](issues/31-staff-support.md#answer) — Resolved. Support can inspect the account, teams, orders and licenses and replace a link on the admin host.
- [32 · Staff permissions](issues/32-staff-permissions.md#answer) — Resolved. Staff roles, suspensions and restoration are enforced on existing and new sessions.
- [33 · Complimentary licenses](issues/33-complimentary-licenses.md#answer) — Resolved. Complimentary access changes neither purchased capacity nor receipts.
- [34 · Publication and prices](issues/34-publication-prices.md#answer) — Resolved. Pilot offer settings are separate from imported content. Buyers confirm an offer revision and keep the original receipt.
- [35 · Purchase and activation notices](issues/35-purchase-activation-notices.md#answer) — Resolved. Notices atomically pairs a recipient’s inbox entry with an email outbox event. Team orders notify only the buyer until a seat is claimed.
- [36 · Membership notices](issues/36-membership-notices.md#answer) — Resolved. Membership messages link to invitations and scoped join decisions. Opening one never grants a membership or license.
- [37 · Completion notices](issues/37-completion-notices.md#answer) — Resolved. Completion and issuance are separate transactions. A dated, recipient-only PDF and its notification commit together.
