# Welle

Welle’s Hungarian website and course platform workspace share a Next.js frontend and a NestJS API. Run commands from `app/`. The standalone prototypes in `../landing/` and `../kurzus/` remain independent.

## Public website

Next.js renders `/`, `/engineering`, `/management`, `/executive` and `/automatizalas` on each request. Text, prices, initial ROI estimates and illustrations are in the initial response. The interactive examples, calculator controls and inquiry dialog use JavaScript. Public page rendering works with only `pnpm --filter web dev` after installing dependencies.

Submitting the form requires the API and PostgreSQL. Migration `0022_welle_inquiries` creates the `inquiry` table. The API validates the page, program, email and task, then saves them with a UUIDv7 and timestamp. `POST /api/inquiries` returns 204 after the insert. There is no email delivery or public read endpoint for inquiries.

## Workspace

The [Welle Courses specification and roadmap](.scratch/welle-courses/spec.md) describe the planned platform. The [course licensing decision](docs/adr/0002-course-licenses.md) defines personal purchases, team orders and access after leaving a team.

The development server retains the customer, project, calculation, quote and PDF examples under `/app`. The API omits these modules outside development and isolated tests, including private pilot deployments. Production web builds exclude their routes and navigation. Set `WELLE_EXAMPLES=false` in both environments before starting development or building to exercise the learner deployment. Set `WELLE_PILOT=true` for both processes when running the private pilot. Restart both processes after changing these settings. Run `pnpm --filter web exec playwright test` with `WELLE_EXAMPLES=false` to check the learner build separately from the development suite. The backend uses Better Auth, the native Nest NodeAdapter, Drizzle, PostgreSQL, BullMQ with Redis, and private local or S3 storage.

## Existing installations

For an existing Welle database, pause the old API and workers before applying migration `0016_estimating-work-ownership`. It backfills and verifies the estimating associations before moving them out of the outbox table. Resume with the matching application build after migration.

When upgrading to `0018_owner-outbox-cancellation`, pause writers that still rely on the project and quote deletion triggers. Apply the migration and resume with the matching API build, which removes linked work through Queue in the deletion transaction.

## Run locally

Requirements: Node.js 24.19+, pnpm 11 and Docker Compose.

1. Run `pnpm install --frozen-lockfile`.
2. Copy `apps/backend/.env.example` and `apps/web/.env.example` to `.env.local` beside each example. Set a fresh `BETTER_AUTH_SECRET`. For local file storage, select `STORAGE_DRIVER=local` and set a separate random `STORAGE_SIGNING_KEY`.
3. Run `docker compose up -d --wait`. With local file storage, `docker compose up -d --wait postgres redis` is sufficient.
4. Run `pnpm --filter backend db:migrate`. Optionally run `pnpm --filter backend db:seed` for demo data.
5. Run `pnpm dev`. Open [Welle](http://localhost:3001) or [Swagger](http://localhost:3000/api/docs).

The development stack uses PostgreSQL 5433, Redis 6380, SeaweedFS 8334 and pgAdmin 5051, with its own Compose project and volumes.

Existing checkouts can keep their original local data by retaining the backend environment and setting the `WELLE_DEV_*` overrides in the root `.env` for their existing Compose project, PostgreSQL connection, and storage. Fresh checkouts use the Welle defaults.

After seeding, sign in as demo@welle.local, or SEED_USER_EMAIL, using the code written to the backend's email log. The seed creates a business, a customer, a project, and two editable calculations. Repeating it preserves edits.

## Local course pilot

Apply all checked-in migrations, through `0040_notice_read_state`. Set `WELLE_PILOT=true` in both `apps/backend/.env.local` and `apps/web/.env.local` and use the same `WEB_URL=http://localhost:3001` in both apps. Keep Next.js on the loopback interface for this private preview. From `app/`, start `pnpm --filter backend dev` and `pnpm --filter web exec next dev -H 127.0.0.1 -p 3001` in separate terminals. The pilot API binds to 127.0.0.1 and refuses course access in production mode. Leave the flag off outside local development.

Edit [the Hungarian catalog](apps/backend/src/api/catalog/courses.hu.ts) in Git. Keep course, chapter, lesson and assessment IDs when renaming or moving content. Generate new item IDs with Node's `randomUUIDv7()`. Increment the catalog version once per release and restart the pilot backend. It publishes the two courses atomically. PostgreSQL serves the highest valid version. Replaying a version leaves it immutable. Validation errors leave the last working version available and stop initial startup if no version exists. To revert content, publish it under a higher version.

Open [Kurzusok](http://courses.localhost:3001/courses). Sign in through [Welle Auth](http://auth.localhost:3001) with a code from the backend email log. A short-lived, single-use token transfers the session by form POST. The learner can buy either pilot course without creating an organization. All purchases are simulated.

Open **Fiókom** to edit the profile or change the sign-in address under **Fiókbeállítások**. Verify both the current and replacement addresses. Sign in with the new address to return to the same library and receipts.

Migration `0026_order_receipts` preserves existing amounts and links historical orders to their original grants. New simulated orders capture the course title, buyer email, selected team name, status and catalog version at confirmation. If the connection drops, reload the checkout page to retrieve the matching receipt. A failed or canceled simulation appears in purchase history without granting access. Start a new checkout to try again.

The pilot sends new invitations to the auth subdomain of `WEB_URL`. For Google or Apple sign-in, register `/api/auth/callback/google` or `/api/auth/callback/apple` on that same host with the provider. The isolated browser suite uses local provider doubles and requires no provider credentials.

To try team distribution, select **Csapatnak vásárolok**, choose or create a team as its owner and confirm five seats. In **Csapatom**, copy the link and open it in a separate browser profile. Sign in as a different person. The seat count changes only after **Kurzus aktiválása**. The learner keeps the license independently of membership. Replacing a link preserves the remaining quantity.

With migration `0027_team_seat_requests`, administrators can request seats on a course page. The owner opens **Csapatom → Függő helyigények**, checks the current price and confirms the requested quantity. Only owners see the selected team's purchase history. Buying more creates a separate link and leaves previous batches intact.

Each course includes a protected player with structured lessons. Open **Tanulmányaim**, choose the course and use the outline to copy a stable lesson address. Links use the course and lesson UUIDs so that title and slug changes preserve access. The player synchronizes the last lesson and passage, voice position, private Markdown notes and bookmarks across devices. The library separates new work from previous completions. A diagnostic does not count towards completion. The player lists the remaining requirements for the current course. After meeting them, open **Fiókom** to download the dated PDF. A blank profile name delays issuance. The QR address verifies an issued certificate without granting access to the private PDF.

Keep the standalone course at `../kurzus/` alongside `app/`. Check out the Git LFS audio before starting the pilot. The backend streams those files after checking the learner’s license. To refresh the private Engineering import from trusted repository content, run `node apps/backend/scripts/import-engineering.mjs 20`, then repeat with `39` and `61`, review the generated files and increment the catalog version. This leaves the public offer and offline workshop unchanged. The 24-lesson beginner course includes about 23 minutes of recorded speech. Its 90–120 minute estimate includes guided work, exercises and quizzes.

In **Csapatom**, manage invitations, join requests and team membership separately from seat activation. Team managers can export a filtered CSV of current members. External and former members count toward consumed capacity without sharing private study activity. A stale report link requires a reload after a team switch.

Use the [admin host](http://admin.localhost:3001/admin) for staff support, complimentary access, audit history, account controls and private offer settings. See [module ownership](apps/backend/docs/module-ownership.md) for initial Super Admin provisioning. Staff permissions are separate from team roles. Invitations, purchases, activations, decisions, completions and certificate issuance use the notification outbox. The bell beside **Fiókom** shows the five most recent notices. **Összes értesítés** opens the full inbox. Opening the preview or an inbox page marks only its notices as read. The dot stays visible while any other notice is unread.

## Included

- One email-code flow for sign-in and first-time account creation; optional Google/Apple providers; verified email changes.
- Business onboarding/switching, owner/admin/member roles, team invitations, profile/account/preferences, business settings and document branding.
- The existing display-only Billing page. The separate course pilot simulates checkout. There is no live payment provider or subscription persistence.
- Organization-scoped customer, project and quote CRUD, optimistic versions, archive/bulk actions, independent recipients and unknown commercial values preserved as null.
- The dashboard at `/app` shows workspace totals, monthly offer activity, an offer stage breakdown, and a recent offers table with direct links to each calculation.
- Create a calculation in a sheet. Open it from the dashboard or offers list to edit quantities, prices, and VAT. Continue to offer preparation to select a project and customer or publish a customer link.
- Prepared offers can be published as versioned links with a fixed PDF. Recipients can respond from the link. Workspace members can revoke it.
- Branding includes Classic, Studio, Blueprint, and Editorial PDF layouts with a live preview and a choice of logo and colors. Published offers retain the layout and PDF captured when they were issued.

The local email adapter writes to the backend log.

Migration `0020_remove-ai-features` removes legacy agent and generation records. It preserves saved quote positions, PDFs, publication links, and notification jobs. Export any old chats or extraction data you need before applying it to an existing deployment.

## Verify

Run pnpm check-types, pnpm lint, pnpm check-architecture, pnpm check:i18n, pnpm api:check, pnpm test:unit and pnpm build.

For HTTP and browser tests, first run `pnpm test:infra`. `pnpm test:api` runs disposable-database HTTP and storage suites. `pnpm test:e2e` runs browser journeys. Test PostgreSQL, Redis, and MinIO listen on loopback ports 55433, 56380, and 59000. The tests use UUID-scoped databases, queues, and storage objects.

See docs/testing.md and apps/backend/docs/best-practices.md.

See the [queue operations runbook](apps/backend/docs/queue-operations.md) for running independent processes and upgrading existing queue installations.

Run `pnpm test:capacity` for the isolated mixed-load smoke test. Use a target profile to measure single-server capacity and verify your proxy before adding HTTP replicas. [Capacity and replica guide](docs/capacity.md)
