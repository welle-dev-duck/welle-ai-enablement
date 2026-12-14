CREATE TABLE "inquiry" (
	"id" text PRIMARY KEY NOT NULL,
	"page" text NOT NULL,
	"program" text NOT NULL,
	"email" text NOT NULL,
	"task" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ALTER COLUMN "preferred_locale" SET DEFAULT 'hu';--> statement-breakpoint
ALTER TABLE "organization_branding" ALTER COLUMN "primary_color" SET DEFAULT '#254df1';--> statement-breakpoint
ALTER TABLE "organization_branding" ALTER COLUMN "accent_color" SET DEFAULT '#dce7ff';--> statement-breakpoint
ALTER TABLE "organization_branding" ALTER COLUMN "text_color" SET DEFAULT '#101522';--> statement-breakpoint
ALTER TABLE "organization_branding" ALTER COLUMN "document_locale" SET DEFAULT 'hu';