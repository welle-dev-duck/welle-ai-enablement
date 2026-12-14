ALTER TABLE "business_profile" ALTER COLUMN "default_vat_rate" SET DATA TYPE numeric(5, 2);--> statement-breakpoint
ALTER TABLE "business_profile" ALTER COLUMN "default_vat_rate" SET DEFAULT 19;--> statement-breakpoint
ALTER TABLE "work_outbox" ADD COLUMN "calculation_id" text;--> statement-breakpoint
ALTER TABLE "work_outbox" ADD CONSTRAINT "work_outbox_calculation_id_calculation_id_fk" FOREIGN KEY ("calculation_id") REFERENCES "public"."calculation"("id") ON DELETE cascade ON UPDATE no action;