# Web

The App Router uses two root layouts. The public site under `src/app/(site)` renders Welle pages at request time. The account layout in `src/app/(account)` keeps session, theme and query providers separate from the public landing pages.

Hungarian is the active next-intl locale. The interface catalog is `messages/hu.json`. Public content and skill descriptions live in `messages/landing/`. Existing German and English interface catalogs are inactive. The example quote documents retain their own language selection.

Shared landing components live in `src/features/landing/`. Images, typefaces and the engineering skills download ship with the application in `public/assets/`.

/app shows offer activity, offer stages and recent offers for the active workspace. /app/quotes, /app/projects and /app/customers provide the workspace's manual CRUD screens. New calculations open in a sheet. Personal, business, team and branding settings support the workspace.

TanStack Query manages server state. Resource cache keys include the active organization, and workspace mutations refresh the affected queries.

The API is proxied under the web origin. Copy .env.example to .env.local, then run pnpm dev from the repository root. See the root README for configuration.
