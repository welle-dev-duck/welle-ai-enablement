# Welle Courses

Status: ready-for-agent

Product design and implementation roadmap, 14 December 2026. The platform is planned. The landing pages, standalone course demo and template workspace already exist.

Read the [licensing decision](../../docs/adr/0002-course-licenses.md) and [glossary](../../GLOSSARY.md) first. AI Hero is the reference for personal purchases and team claims. Welle’s [offline player](../../../kurzus/README.md) is the reference for learning. The screens, reporting rules and technical design below are Welle’s own.

## What users do

**Buy for myself.** Open a course, see its curriculum and one-time price, and complete checkout. Sign in when needed and return to the course. Start learning immediately. A personal workspace is created automatically and stays out of the way. No organization setup or manual code entry.

**Buy for a team.** Select “Csapatnak vásárolok”, choose a quantity and select or create the purchasing team. Show the unit price, quantity and total. After simulated payment, show a shareable claim link, remaining seat count and purchase record. Buying for others consumes no seat for the buyer. A buyer who wants to study can explicitly claim one.

**Claim a seat.** Open the link, authenticate if needed, review the course and confirm with “Kurzus aktiválása”. A learner can claim without joining the team. Opening a link, following a login redirect or previewing a message never consumes a seat. Explain exhausted or disabled links in Hungarian. Existing license holders go to their course without consuming another seat.

**Learn.** “Tanulmányaim” combines all licensed courses across purchases and teams. Resume the last lesson, review progress, open bookmarks and download certificates. Show organization switching only where it affects administration or purchasing.

**Manage a team.** “Csapatom” shows members, purchases, available and claimed seats, link management and reports. Invite administrators separately from distributing course access. Support email invitations and optional join requests via a code with administrator approval. A join code is independent of every course claim link.

## Application boundaries

One Next.js application, one NestJS API, Better Auth, PostgreSQL and the existing queue, notification and storage infrastructure. Use Hungarian messages with next-intl and English route names.

| Local host | Responsibility |
| --- | --- |
| `localhost:3001` | Existing public Welle website and inquiries |
| `auth.localhost:3001` | Email OTP, optional Google and Apple, verified email changes and invitation acceptance |
| `courses.localhost:3001` | Catalog, purchase, redemption, learning and team management |
| `admin.localhost:3001` | Welle staff operations |

Preserve the intended destination through authentication. Test the actual hosts, trusted origins, session handoff and redirects. Keep existing customer, project, quotation and PDF examples accessible in development under `/examples` and out of the learner experience.

## Course library

| Course | Initial scope | Proposed one-time net price |
| --- | --- | --- |
| Introduction to LLMs and Harnesses | Original Hungarian beginner course, 20–25 lessons over 90–120 minutes | 9 900 Ft |
| AI Engineering Crash Course | Private development import of the six chapters and 61 lessons in `kurzus/` | 30 000 Ft |

The introductory course covers tokens and inference, reasoning limitations, context and memory, model choice, harnesses, agent tools and approvals, everyday workflows and a final assessment. Include original interactive examples, narrated lessons, quizzes and a certificate.

Keep the 61-lesson import private pending commercial clearance. The [six-lesson Welle offer](../../../engineering/README.md) is a different curriculum. Preserve its existing materials and public description until the commercial product is selected. Keep the offline prototype functional.

Author versioned content under `app/packages/courses/` with stable identifiers. Sync catalog metadata to PostgreSQL. Serve protected content and private media to licensed learners. Keep grading answers server-side. Changes to lessons preserve existing progress and certificates. Mark added lessons for returning learners.

Use reusable lesson components for text, diagrams, glossaries, synchronized narration, video, code, prompts, scenarios, exercises, quizzes, assessments and downloads. Support custom interactive lessons, reading and presentation modes, playback preferences and sentence highlighting. Preserve free navigation, private Markdown notes, bookmarks and cross-device resume. Full offline access stays outside the web release.

Each course configures required lessons, exercises and quizzes. The initial assessment is diagnostic. Default to an 80% final pass mark and unlimited retries. NestJS evaluates completion and issues a branded PDF with learner, course, completion date, unique ID and verification QR code. Preserve the completed version and support public certificate verification.

## Operations and privacy

- Owners manage billing, administrators, ownership transfer and team deletion. Owners and admins handle invitations, members, purchases within their permissions, claim links and reports. Membership alone unlocks no paid content.
- Show claim counts to the purchasing team. For current members who claimed a team-funded seat, report overall progress, status, last activity under that team and completion. Offer filters and CSV export. Keep private notes, submitted code, individual answers and other employers hidden.
- For non-member claimants and former members, the proposed privacy default is to retain the purchase and seat count and omit ongoing individual progress reporting. Explain reporting before activation. Never infer team membership from a claim.
- Keep Welle staff roles independent of team roles. Support can investigate accounts, claims and orders and replace claim links. Super Admin also manages publication, pricing, complimentary grants, suspensions and staff permissions. Audit privileged actions.
- Queue transactional email and in-app notices for invitations, join requests and decisions, purchases, activation, completion and certificates. Keep marketing and inactivity reminders off. Use local delivery adapters during development.

## Implementation sequence and acceptance checks

1. **Authentication and catalog.** Route the four hosts and preserve invitation and claim destinations. Verify anonymous browsing, personal sign-in without organization onboarding, multi-team switching and staff isolation.
2. **Purchase to first lesson.** Exercise the full flow with two private sample courses and simulated checkout. One team buys five seats. A non-member claims one and opens a protected lesson. The buyer sees four seats remaining. The learner gains no team permissions. Direct purchase of the other course opens it immediately.
3. **Concurrency and lifecycle.** Repeat a payment event and a claim without creating duplicates. Race two accounts for the final seat and grant exactly one license. Replace the link without restoring claimed seats. Leave or delete the team and verify uninterrupted access and no future employer visibility.
4. **Full player and content.** Import the private Engineering demo and write the introductory course. Verify desktop and mobile layouts, protected media, narration, resume across devices, assessment retries, certificates and revision handling. Run the standalone course tests too.
5. **Administration.** Exercise owner, admin, member, non-member, Support and Super Admin journeys. Verify reporting boundaries, exports, notifications, audit history and development-only examples.
6. **Later commercial launch.** Connect Stripe to the same order fulfillment operation. Keep simulated payments disabled in public production. Verify invoicing, course publication permissions and launch pricing separately.

## Proposed implementation boundaries

Follow [module ownership](../../apps/backend/docs/module-ownership.md). Catalog owns public metadata and versions. Orders owns purchase lines, quantity, currency, price snapshots and fulfillment. Licensing owns seats, links, claims and personal licenses. Learning owns progress, notes, bookmarks, attempts, completions and certificates. Auth and Organizations retain their existing membership responsibilities.

Use NestJS public module operations within one database transaction for fulfillment and redemption. Persist provider event identities for idempotent fulfillment. Enforce one license per learner and course and one claim per seat. Check link validity, available capacity and existing license in the transaction. Queue notifications only for committed changes. Do not cascade team deletion into personal learning records.
