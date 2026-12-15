ALTER TABLE "catalog_course" ADD COLUMN "listed" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "catalog_course" ADD COLUMN "price_override" integer;--> statement-breakpoint
ALTER TABLE "catalog_course" ADD COLUMN "offer_revision" integer DEFAULT 0 NOT NULL;