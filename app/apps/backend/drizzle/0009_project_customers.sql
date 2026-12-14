CREATE TABLE "project_customer" (
	"organization_id" text NOT NULL,
	"project_id" text NOT NULL,
	"customer_id" text NOT NULL,
	CONSTRAINT "project_customer_organization_id_project_id_customer_id_pk" PRIMARY KEY("organization_id","project_id","customer_id")
);
--> statement-breakpoint
INSERT INTO project_customer (organization_id, project_id, customer_id)
SELECT organization_id, id, customer_id FROM project WHERE customer_id IS NOT NULL
UNION SELECT organization_id, project_id, customer_id FROM quote WHERE project_id IS NOT NULL AND customer_id IS NOT NULL
ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE quote q SET recipient = jsonb_build_object('name', c.name, 'email', c.email, 'address', c.address, 'phone', c.phone, 'vatId', c.vat_id)
FROM customer c WHERE q.organization_id=c.organization_id AND q.customer_id=c.id AND q.recipient IS NULL;
--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM project p WHERE p.customer_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM project_customer pc WHERE pc.organization_id=p.organization_id AND pc.project_id=p.id AND pc.customer_id=p.customer_id
  )) OR EXISTS (SELECT 1 FROM quote q WHERE q.project_id IS NOT NULL AND q.customer_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM project_customer pc WHERE pc.organization_id=q.organization_id AND pc.project_id=q.project_id AND pc.customer_id=q.customer_id
  )) THEN RAISE EXCEPTION 'Project participant backfill incomplete'; END IF;
  IF EXISTS (SELECT 1 FROM quote WHERE customer_id IS NOT NULL AND recipient IS NULL) THEN
    RAISE EXCEPTION 'Quote recipient backfill incomplete';
  END IF;
END $$;
--> statement-breakpoint
ALTER TABLE "project" DROP CONSTRAINT "project_organization_id_customer_id_customer_organization_id_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "quote_organization_id_customer_id_customer_organization_id_id_fk";
--> statement-breakpoint
ALTER TABLE "quote" DROP CONSTRAINT "quote_organization_id_project_id_customer_id_project_organization_id_id_customer_id_fk";
--> statement-breakpoint
DROP INDEX "project_membership_unique";--> statement-breakpoint
ALTER TABLE "project_customer" ADD CONSTRAINT "project_customer_organization_id_project_id_project_organization_id_id_fk" FOREIGN KEY ("organization_id","project_id") REFERENCES "public"."project"("organization_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_customer" ADD CONSTRAINT "project_customer_organization_id_customer_id_customer_organization_id_id_fk" FOREIGN KEY ("organization_id","customer_id") REFERENCES "public"."customer"("organization_id","id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "project_customer_customer_idx" ON "project_customer" USING btree ("organization_id","customer_id");--> statement-breakpoint
ALTER TABLE "project" DROP COLUMN "customer_id";--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "customer_id";
