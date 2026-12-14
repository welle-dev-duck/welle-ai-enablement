ALTER TABLE "business_profile" RENAME TO "organization_profile";--> statement-breakpoint
ALTER TABLE "calculation" RENAME TO "quote";--> statement-breakpoint
ALTER TABLE "project_audit" RENAME COLUMN "calculation_id" TO "quote_id";--> statement-breakpoint
ALTER TABLE "publication" RENAME COLUMN "calculation_id" TO "quote_id";--> statement-breakpoint
ALTER TABLE "work_outbox" RENAME COLUMN "calculation_id" TO "quote_id";--> statement-breakpoint
ALTER TABLE "workflow_operation" RENAME COLUMN "calculation_id" TO "quote_id";--> statement-breakpoint
ALTER TABLE "organization_profile" DROP CONSTRAINT "business_profile_organization_id_unique";--> statement-breakpoint
ALTER TABLE "organization_profile" DROP CONSTRAINT "business_profile_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "calculation_organization_id_organization_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "calculation_organization_id_customer_id_customer_organization_id_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "calculation_organization_id_project_id_project_organization_id_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "calculation_organization_id_project_id_customer_id_project_organization_id_id_customer_id_fk";
--> statement-breakpoint
ALTER TABLE "publication" DROP CONSTRAINT "publication_organization_id_calculation_id_calculation_organization_id_id_fk";
--> statement-breakpoint
ALTER TABLE "work_outbox" DROP CONSTRAINT "work_outbox_calculation_id_calculation_id_fk";
--> statement-breakpoint
ALTER TABLE "workflow_operation" DROP CONSTRAINT "workflow_operation_organization_id_calculation_id_calculation_organization_id_id_fk";
--> statement-breakpoint
DROP INDEX "calculation_org_id_unique";--> statement-breakpoint
DROP INDEX "calculation_org_updated_idx";--> statement-breakpoint
DROP INDEX "project_audit_calculation_idx";--> statement-breakpoint
DROP INDEX "publication_calculation_version_unique";--> statement-breakpoint
ALTER TABLE "quote" ADD COLUMN "distance_km" numeric(8, 1);--> statement-breakpoint
CREATE UNIQUE INDEX "quote_org_id_unique" ON "quote" USING btree ("organization_id","id");--> statement-breakpoint
ALTER TABLE "organization_profile" ADD CONSTRAINT "organization_profile_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_organization_id_customer_id_customer_organization_id_id_fk" FOREIGN KEY ("organization_id","customer_id") REFERENCES "public"."customer"("organization_id","id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_organization_id_project_id_project_organization_id_id_fk" FOREIGN KEY ("organization_id","project_id") REFERENCES "public"."project"("organization_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_organization_id_project_id_customer_id_project_organization_id_id_customer_id_fk" FOREIGN KEY ("organization_id","project_id","customer_id") REFERENCES "public"."project"("organization_id","id","customer_id") ON DELETE cascade ON UPDATE restrict;--> statement-breakpoint
ALTER TABLE "publication" ADD CONSTRAINT "publication_organization_id_quote_id_quote_organization_id_id_fk" FOREIGN KEY ("organization_id","quote_id") REFERENCES "public"."quote"("organization_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_outbox" ADD CONSTRAINT "work_outbox_quote_id_quote_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quote"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workflow_operation" ADD CONSTRAINT "workflow_operation_organization_id_quote_id_quote_organization_id_id_fk" FOREIGN KEY ("organization_id","quote_id") REFERENCES "public"."quote"("organization_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "quote_org_updated_idx" ON "quote" USING btree ("organization_id","updated_at");--> statement-breakpoint
CREATE INDEX "project_audit_quote_idx" ON "project_audit" USING btree ("organization_id","quote_id");--> statement-breakpoint
CREATE UNIQUE INDEX "publication_quote_version_unique" ON "publication" USING btree ("quote_id","version");--> statement-breakpoint
UPDATE "quote" SET "distance_km" = ("travel"->>'distanceKm')::numeric
WHERE ("travel"->>'distanceKm') ~ '^[0-9]+(\.[0-9]+)?$';--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "travel";--> statement-breakpoint
ALTER TABLE "organization_profile" ADD CONSTRAINT "organization_profile_organization_id_unique" UNIQUE("organization_id");