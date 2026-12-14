# Welle Courses

Status: ready-for-agent

## Problem Statement

A Hungarian learner can explore Welle’s programs and send an inquiry, but cannot buy a course, open it on another device or retrieve proof of completion. The standalone player saves progress locally. Losing a device or a work email can separate the learner from their work.

A company buying training for several people needs to know how many places remain and how to distribute them. A contractor may need the course without joining the company’s workspace. The buyer needs a purchase record and appropriate reporting, while the learner needs permanent access and privacy after changing jobs.

Welle needs to deliver a second course without reimplementing the player. Staff also need a way to resolve purchase and access issues without enrolling themselves in customer teams.

## Solution

Offer a Hungarian course catalog with a one-time purchase for myself or my team. A personal purchase opens the course immediately. A team purchase gives the buyer one shareable claim link with a fixed number of seats. A signed-in person confirms their claim and receives a permanent, non-transferable course license. Claiming is independent of team membership.

For example, Éva buys five seats for her team. She shares the link with Bence, an external contractor. He signs in, reviews the course and confirms. Éva sees four seats left. Bence sees the course in “Tanulmányaim” without acquiring a role on Éva’s team. Opening the link again takes him to the same course and leaves four seats available.

Use Welle’s existing visual language and offline learning experience. Give learners one library, synchronized progress and verifiable certificates. Give buyers a separate area for orders, links and reports. The first release is a private environment with simulated payments.

## User Stories

### Discover courses and sign in

1. As a visitor, I want to browse “Kurzusok” before signing in, so that I can decide whether Welle offers what I need.
2. As a prospective learner, I want to see the syllabus, language, prerequisites, duration and one-time net price, so that I can judge the commitment before checkout.
3. As a Hungarian learner, I want to read navigation, errors, receipts and learning instructions in Hungarian, so that I can follow the whole journey in one language.
4. As a mobile learner, I want to sign in and study on a narrow screen, so that I can work through a lesson away from my desk.
5. As a returning learner, I want to sign in with an emailed code or a configured social provider, so that I can return to my existing account.
6. As a signed-out visitor, I want to return to my course, claim or invitation after sign-in, so that I can finish the action I started.
7. As an independent learner, I want to start without setting up a company or joining one, so that I can study on my own.
8. As a learner changing jobs, I want to verify a replacement email on my existing account, so that I can keep access to my licenses and certificates.

### Purchase for myself or a team

9. As a personal buyer, I want to complete a single-seat checkout and go straight to the first lesson, so that I can start without redeeming a separate code.
10. As a license holder, I want to see an option to continue a course I already own, so that I can avoid an unnecessary second purchase.
11. As a license holder, I want to buy the same course for a team, so that I can train colleagues even if I own it personally.
12. As a team buyer, I want to select “Csapatnak vásárolok” and choose or create a team, so that I can attribute the order to the correct organization.
13. As a team buyer, I want to set the number of seats and review the course, unit price, quantity and total, so that I can check the order before confirming.
14. As a pilot participant, I want to see that checkout is simulated, so that I know that no money will move.
15. As a buyer, I want to retry an interrupted checkout and see a single completed order, so that I can recover without duplicating seats.
16. As a buyer, I want to see the original quantity, price, currency and status in purchase history, so that I can reconcile purchases after prices change.
17. As a team buyer, I want to receive the full quantity purchased without automatic self-enrollment, so that I can buy exclusively for other people.
18. As a team buyer, I want to use one seat for myself through the same confirmation flow, so that I can join the course deliberately.
19. As a team buyer, I want to buy additional seats for an existing course, so that I can onboard another group without disturbing earlier claims.

### Distribute and claim seats

20. As a team manager, I want to copy one claim link for a purchased course and share it with several people, so that I can distribute a batch without managing individual codes.
21. As a team manager, I want to see purchased, claimed and remaining quantities for each order, so that I can decide when to purchase more.
22. As a team manager, I want to disable or replace a shared link, so that I can stop use of a leaked link while preserving existing claims and unused capacity.
23. As a recipient, I want to review the course and account before pressing “Kurzus aktiválása”, so that I can avoid permanently claiming a seat with the wrong identity.
24. As a recipient, I want to open a claim link without using a seat, so that I can preview it or sign in later.
25. As an external contractor, I want to claim without a team invitation, so that I can learn without gaining access to company administration.
26. As a returning claimant, I want to reopen a course I already own without consuming another seat, so that I can safely revisit a shared link.
27. As a recipient, I want to get a clear Hungarian message if a link is disabled, replaced or exhausted, so that I know when to contact the buyer.
28. As a learner, I want to see my newly claimed course immediately alongside personal purchases, so that I can find all my courses in one place.
29. As a former employee, I want to retain my course, progress, notes and certificates after leaving a team, so that I can keep learning throughout my career.
30. As a buyer, I want to see that redeemed seats stay consumed after a member leaves, so that I understand how much training capacity remains.

### Study and practice

31. As a learner, I want to see “Tanulmányaim” across all teams and personal purchases, so that I can start studying without choosing a workspace.
32. As a returning learner, I want to resume the last lesson and playback position on a different device, so that I can continue where I stopped.
33. As a learner, I want to see completed lessons, remaining requirements and newly assigned courses, so that I can choose my next activity.
34. As an experienced learner, I want to jump between chapters and revisit earlier lessons, so that I can focus on unfamiliar material.
35. As a learner, I want to switch between reading, illustrated notes and presentation views, so that I can choose a format suited to the lesson.
36. As a listener, I want to choose a voice and playback speed and follow highlighted sentences, so that I can listen at a comfortable pace.
37. As a learner, I want to open a glossary definition and return to the same passage, so that I can understand a technical term without losing my place.
38. As a learner, I want to save private Markdown notes and bookmarks against a lesson, so that I can return to my own examples across devices.
39. As a beginner, I want to experiment with tokenization, context limits and agent actions, so that I can see how an LLM and its harness work together.
40. As an engineer, I want to try code exercises, see test feedback and review solutions, so that I can practice before comparing approaches.
41. As a learner, I want to copy prompts and download the materials offered in a lesson, so that I can apply the exercises in my own environment.
42. As a learner, I want to see newly added lessons without losing prior progress, so that I can keep up with a revised course.

### Measure learning and prove completion

43. As a learner, I want to take a diagnostic assessment without affecting my final result, so that I can identify topics I should practice.
44. As a learner, I want to see which lessons, exercises, quizzes and final score are required, so that I can plan how to finish.
45. As a learner, I want to retry assessments and see my result after each attempt, so that I can improve until I meet the requirements.
46. As a successful learner, I want to receive a downloadable Welle certificate automatically, so that I can demonstrate completion to others.
47. As a graduate, I want to find my original dated certificate after a content revision, so that I can prove which version I completed.
48. As a certificate recipient, I want to share a verification link or QR code, so that a third party can check authenticity.
49. As a verifier, I want to confirm the named learner, course, date and certificate validity, so that I can verify the credential without accessing the learner’s account.

### Manage a team and its reports

50. As a team owner, I want to invite members and administrators by email, so that I can delegate responsibilities independently of course access.
51. As an invitee, I want to accept an invitation on the intended account, so that I can join the right team without using a course seat.
52. As a prospective member, I want to request membership with a team join code, so that I can ask to join without a public organization directory.
53. As a team administrator, I want to approve or decline join requests, so that I can control who becomes a member.
54. As a member of several teams, I want to switch the active team for management and purchasing, so that I can keep orders and reports separate.
55. As a team member, I want to leave a team without losing my learning history, so that I can end an affiliation independently of my education.
56. As a team owner, I want to manage administrators, billing, ownership transfer and team deletion, so that I can handle company changes responsibly.
57. As a team administrator, I want to remove a member and end their administrative access, so that I can keep the team roster current.
58. As a team manager, I want to filter course results and export permitted rows to CSV, so that I can report on training funded by my team.
59. As a learner, I want to know which progress information the purchasing team may see before claiming, so that I can make an informed choice.
60. As a learner, I want to keep notes, submitted code, answers and other employers private, so that I can practice freely.
61. As a former member, I want to stop sharing ongoing individual progress when I leave, so that my former employer cannot follow my future learning.
62. As a contractor outside the team, I want to claim without exposing my ongoing individual learning activity, so that I can accept sponsored training privately.

### Operate and extend Welle

63. As a course author, I want to compose versioned lessons from reusable content blocks, so that I can publish another course without building a new player.
64. As a course author, I want to define completion requirements per course, so that I can assess different kinds of learning.
65. As a Welle publisher, I want to keep development courses private and control publication and prices, so that I can test the library before launch.
66. As a support specialist, I want to inspect accounts, claims and orders and replace claim links, so that I can resolve delivery issues without joining a customer team.
67. As a Welle super administrator, I want to issue complimentary access and manage account suspension and staff roles, so that I can resolve exceptional cases with clear authority.
68. As a Welle operator, I want to review who performed a privileged action and when, so that I can investigate changes to access and purchases.
69. As a learner, I want to receive activation, completion and certificate notices in the app and by email, so that I can find my course and proof of completion later.
70. As a team participant, I want to receive relevant invitation, membership decision and order notifications, so that I know when I need to act.
71. As a Welle developer, I want to retain the original CRUD and PDF examples in development, so that I can refer to proven workflows without exposing them to learners.
72. As a workshop facilitator, I want to keep the original standalone player usable offline, so that I can run existing workshops independently of the hosted platform.

## Implementation Decisions

### Application and identity

- Keep one Next.js application and one NestJS API. Preserve the existing public Hungarian website and inquiry form. Serve sign-in and invitations on the auth subdomain, learning and teams on courses, and internal operations on admin. Use the same host split locally under localhost on port 3001.
- Use Hungarian messages through next-intl, English route names and Welle’s existing typography and illustrations. The main learner destinations are “Kurzusok”, “Tanulmányaim” and, when relevant, “Csapatom”. The account menu contains profile, certificates, purchase history and settings. Give the player a focused layout.
- Reuse Better Auth email OTP, configured Google and Apple providers, verified email changes, multiple organization memberships and explicit invitation acceptance. Preserve the intended Welle destination through authentication. Restrict redirects and trusted origins to configured destinations.
- Provision a single-person workspace automatically for personal purchases. Keep company creation optional. A learner may create or join multiple business teams. The active team scopes management and purchasing. The learner’s library is independent of that selection.
- Distinguish an email invitation, an administrator-approved join request and a course claim. Only the first two can establish membership. A departing sole owner must transfer ownership before leaving a team with other members.
- Preserve the customer, project, quotation and PDF examples behind development-only access. Keep the existing authentication, queue, notification, caching and storage capabilities.

### Commerce and licensing

- Follow ADR 0002. Personal checkout grants the purchaser one course license immediately upon successful fulfillment. Show existing access before personal checkout. A learner who owns the course may still purchase seats for a team.
- Team checkout chooses a course, team and positive whole seat quantity. Confirm the selected team and price before submission. The server verifies purchaser authority and calculates the amount from the catalog. Keep a snapshot of the buyer, course, quantity, currency, unit price, total, status and fulfillment identity. A later price change cannot rewrite an order.
- Use simulated checkout only in the private pilot. Label simulated transactions and disable simulation in public production. A failed or canceled payment grants nothing. Repeated confirmation of the same payment returns the original fulfillment.
- A fulfilled team order provides one shared claim link for its purchased quantity. Its buyer receives no automatic license. Additional purchases have independent quantities and links. Unused seats have no default expiry. Disabling or rotating a link invalidates the old link and preserves all claims and remaining capacity.
- A preview is read-only. Authentication must round-trip to the claim review screen. Only explicit confirmation by the signed-in learner can spend capacity. No company email restriction, active team or invitation is required. A claim grants no administrative permissions.
- Enforce one lifetime license per learner and course and at most one claim per seat. Check link validity, ownership and available capacity together. An existing license holder uses their course without a second license or additional consumption. Give an unlicensed recipient an actionable outcome for an unavailable link.
- Commit a claim and its license together. Competing claims cannot oversell. A failed grant leaves the seat available. A consumed seat can never be transferred or reclaimed. Leaving, switching, rejoining or deleting a team never removes a learner’s license or learning records.

### Courses and learning

| Course | Private pilot content | Provisional one-time net price |
| --- | --- | --- |
| Introduction to LLMs and Harnesses | Original Hungarian beginner course, 20–25 lessons over 90–120 minutes | 9 900 Ft |
| AI Engineering Crash Course | Six chapters and 61 lessons from the existing offline prototype | 30 000 Ft |

- Cover tokens and inference, reasoning limitations, context and memory, model choice, harnesses, agent tools and approvals, everyday workflows and a final assessment in the introductory course. Include interactive demonstrations, narration and quizzes.
- Preserve the Engineering prototype’s exercises, solutions, practice scenarios, chapter quizzes, pre- and post-assessments, milestones and illustrated explanations. Its private import is distinct from the original six-lesson Welle Engineering offer. Keep the public offer unchanged.
- Author structured, versioned course content in Git. Synchronize catalog metadata to PostgreSQL. Give courses, chapters, lessons and assessments stable identities independent of ordering, titles and slugs. Preserve past completions across revisions and flag new lessons separately.
- Compose reusable blocks for rich text, diagrams, glossaries, synchronized narration, video, code, prompts, scenarios, exercises, quizzes, assessments and downloads. Support custom interactive lessons. Offer reading and presentation modes, playback preferences, sentence highlighting and a return from glossary entries.
- Enforce course licenses on the server for lessons and private media. Keep paid material and grading keys out of public bundles. Keep explicitly free resources available. Record progress, position, bookmarks and notes per learner and course across devices.
- Allow free navigation. Evaluate completion in NestJS against versioned requirements for required lessons, exercises, quizzes and a final assessment. The pre-assessment is diagnostic. Default to an 80% passing score on the final assessment with unlimited retries.
- Record completion once for the qualifying version. Issue a branded PDF with learner name, course, date, unique certificate identifier and verification QR code. Expose a minimal public verification result. A new content version preserves existing credentials.

### Administration and privacy

- Team owners control billing, administrator roles, ownership transfers and deletion. Owners and admins manage members, requests, claim links and reports. Admins may request seats. Verify billing authority before completing a team purchase. Ordinary members receive no administrative capabilities.
- Separate seat counts from individual learning reports. Show purchased, claimed and remaining quantities for team orders. Show a current member’s overall progress, status, last activity under that team and completion only for courses that member claimed through that team. Apply identical visibility rules to filters and CSV exports.
- Use the privacy default in Further Notes for external claimants and former members. Explain reporting before activation. Exclude private notes, submitted code, answers, attempt details and other team affiliations from reports.
- Keep internal Support and Super Admin roles separate from team roles. Support can inspect users, teams, orders and claims and replace links. Super Admin also controls publication, pricing, complimentary grants, suspension and staff permissions. Audit privileged actions. Neither role receives routine access to learner notes.
- Use existing queues for in-app and email notifications about invitations, join requests and decisions, successful purchases, activation, completion and certificate issuance. Deliver only committed outcomes and suppress duplicate notices on retries. Use local delivery adapters during development.

### Service responsibilities and contracts

Follow ADR 0001. Keep one PostgreSQL database and migration stream. Each top-level NestJS feature owns its records and exposes narrow operations to other features. Use shared transactions for fulfillment and claims. Generate persisted identifiers with the repository’s UUIDv7 convention. Keep provider event identities separate.

| Owner | Records and public behavior |
| --- | --- |
| Auth and Organizations | Resolve verified identities, memberships, invitations, join requests, team roles and purchasing authority. |
| Catalog | Maintain course identities, versions, publication state and pricing. Return public summaries separately from authorized lessons. |
| Orders | Create and retrieve scoped orders, preserve price snapshots and apply a confirmed payment once. |
| Licensing | Issue personal or complimentary licenses, provision seats, manage claim links, confirm claims and answer course access checks. |
| Learning | Return the personal library, save lesson state, grade attempts, record completions and issue and verify certificates. |
| Team reporting | Combine scoped order, claim, membership and progress data using their owners’ operations. Return the same permitted data for screens and exports. |
| Platform administration | Authorize staff operations, delegate changes to the owning feature and retain an audit history. |
| Storage, Queue and Notifications | Deliver private assets, generated documents and transactional notices through the existing infrastructure. |

Publish validated request and response contracts through the existing OpenAPI and generated browser types and validators. Distinguish authentication required, insufficient permission, missing access, an existing license, an exhausted link and a successful claim. Keep protected responses scoped to the requesting account and authorized team.

## Testing Decisions

Use the existing Playwright browser journeys as the primary acceptance boundary. Use targeted NestJS HTTP tests for concurrency, authorization, retries and failure cases that are difficult to force through the browser. Keep the existing standalone course checks as regression coverage.

A good test observes what a learner, buyer, staff member or API client can do and see. Assert the resulting license, remaining quantity, rendered content, downloadable document or delivered message through public behavior. Avoid assertions about component state, repository calls, SQL ordering or private service methods. Do not duplicate every browser path at the HTTP layer.

### Browser journeys

Reuse the production frontend, isolated backend, protected test fixtures and captured OTP mail used by the dashboard and organization settings journeys. Follow the responsive landing tests for desktop and mobile, and the quote publication journey for a second browser identity, real PDFs and public links. Run through the actual host split using isolated test ports.

| Journey | Observable result |
| --- | --- |
| Sign in from a course, invitation or claim link | Each user returns to the intended destination. A new individual can buy without setting up a team. A verified email change preserves the library. |
| Personal checkout | The pilot displays simulated payment. Confirming opens the course immediately. Revisiting shows access and one historical order at the original price. |
| Team checkout and external claim | A buyer purchases five seats and receives one link. A second account previews it, signs in and confirms. Four seats remain. The learner can study without team administration. The buyer can claim a separate seat. |
| Link replacement and duplicate access | An old link stops granting access. The replacement respects the remaining quantity. A license holder reopening the claim consumes nothing. |
| Two courses and multiple teams | A learner buys one course and claims another. Both remain visible across team switches, departure and team deletion. An unrelated team sees neither order. |
| Player and synchronization | Resume in a fresh session on another device. Verify playback, sentence highlighting, glossary return, free navigation, interactive practice, notes and bookmarks on both courses. |
| Assessment and certificate | A diagnostic result does not block completion. A failed final can be retried. Meeting the requirements yields a PDF with a working verification link. A later course revision preserves the credential. |
| Team and staff operations | Invitations and approved join requests change membership independently of claims. Role-appropriate reports and CSVs agree. A privileged change appears in the audit history. |

### Targeted HTTP journeys

Use the existing isolated PostgreSQL, Redis and private storage services with real application authentication. Extend the patterns used by organization invitation tests, concurrent quote edits, cross-replica permissions, bounded storage, PDF rendering and durable notification recovery. No paid credentials or developer database are required.

- **Orders and Licensing.** Reject altered prices, invalid quantities and unauthorized purchases. Replay a successful payment and verify one fulfillment. Failed and canceled checkouts leave no usable seats. Retry after an interrupted response and check the same outcome.
- **Claims.** Race two different learners for the final seat. Exactly one gains access and zero seats remain. Race a single learner against two valid links for the same course. Exactly one seat across both orders is consumed. Check invalidation, exhausted links, failure rollback and retries after a successful claim.
- **Auth, Organizations and reporting.** Exercise anonymous, external, member, admin, owner, Support and Super Admin requests. Check stale team selections, cross-team reads and writes, revoked membership, exports and disabled staff access. A personal license survives removal. Individual reporting ends when membership ends.
- **Catalog, Learning and Storage.** Check public, private and licensed content with different identities. Reject unauthorized media, notes, answer keys and forged completion. Exercise the configured score boundary, missing requirements, repeated passing submissions and version changes. Verify that public certificate lookup exposes only the intended result.
- **Queue and Notifications.** Repeat delivery and restart processing. Confirm one notice per intended outcome and no success notification on rollback. Use the existing test mail adapter.

### Regression checks

Keep offline coverage for all 61 lessons, solutions, examples, quizzes, narration timing, glossary links and assessments. Preserve the existing landing, inquiry, authentication, organization and development example journeys. Verify generated contracts, Hungarian message keys, type checks, architecture checks, lint and production builds when the platform is implemented.

## Out of Scope

- Live Stripe payments, production invoicing, refunds and public operation of the simulated checkout.
- Recurring subscriptions, pooled reusable licenses, transferring a claim to another learner and revoking course access on employment changes.
- Mandatory team onboarding, membership-gated claims, separate codes for every seat and company-domain restrictions.
- Public release of the 61-lesson import without commercial clearance or replacing the existing six-lesson Engineering offer.
- A visual course editor, a downloadable copy of the complete hosted platform, live cohorts, marketing campaigns and inactivity reminders.
- Replacing the standalone offline course, deleting the CRUD examples or splitting the frontend into a separate Vite application.

## Further Notes

The accepted licensing decision supersedes earlier proposals for employer-controlled course access. AI Hero is the reference for purchasing and claiming. The player follows Welle’s existing prototype. Welle’s reporting and staff permissions are local product decisions.

**Privacy default.** Count external and former members’ claims toward the buyer’s purchased quantity. Omit their ongoing individual learning activity from the buyer’s reports. This carries forward the proposed default in the original roadmap.

**Delivery order**

1. Establish host routing, sign-in, optional team onboarding and a private two-course catalog.
2. Connect simulated personal and team checkout to claim links and a protected first lesson. Prove the five-seat journey, final-seat race and membership independence before expanding the player.
3. Deliver the reusable player, two curricula, synchronized learning state, assessment rules and certificate verification.
4. Complete team reports, staff operations, audit history, transactional notices and development-only example access.
5. Handle live payment integration, invoicing, publication rights and final commercial pricing in a separate launch effort.
