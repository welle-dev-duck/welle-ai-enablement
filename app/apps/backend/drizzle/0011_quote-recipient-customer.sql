ALTER TABLE "quote" ADD COLUMN "customer_id" text;--> statement-breakpoint
ALTER TABLE "quote" ADD CONSTRAINT "quote_organization_id_customer_id_customer_organization_id_id_fk" FOREIGN KEY ("organization_id","customer_id") REFERENCES "public"."customer"("organization_id","id") ON DELETE SET NULL ("customer_id") ON UPDATE NO ACTION;--> statement-breakpoint
CREATE INDEX "quote_org_customer_idx" ON "quote" USING btree ("organization_id","customer_id");
