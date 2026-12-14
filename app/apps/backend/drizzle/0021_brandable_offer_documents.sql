ALTER TABLE "publication" RENAME COLUMN "decline_reason" TO "decision_reason";--> statement-breakpoint
ALTER TABLE "organization_branding" ADD COLUMN "document_layout" text DEFAULT 'classic' NOT NULL;