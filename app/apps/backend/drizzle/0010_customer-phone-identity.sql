DROP INDEX "customer_identity_unique";--> statement-breakpoint
ALTER TABLE "customer" ADD COLUMN "normalized_phone" text GENERATED ALWAYS AS (nullif(regexp_replace(phone, '[^0-9]', '', 'g'), '')) STORED;--> statement-breakpoint
-- Keep the newest active contact for each phone identity and carry over its project links.
CREATE TEMP TABLE customer_phone_duplicates ON COMMIT DROP AS
SELECT id AS duplicate_id, organization_id, keeper_id
FROM (
  SELECT id, organization_id,
    first_value(id) OVER (
      PARTITION BY organization_id, normalized_name, normalized_phone
      ORDER BY archived, created_at DESC, id DESC
    ) AS keeper_id
  FROM customer WHERE normalized_phone IS NOT NULL
) ranked
WHERE id <> keeper_id;
--> statement-breakpoint
UPDATE customer keeper
SET email = coalesce(nullif(keeper.email, ''), extras.email, ''),
    address = coalesce(nullif(keeper.address, ''), extras.address, ''),
    vat_id = coalesce(nullif(keeper.vat_id, ''), extras.vat_id, ''),
    version = keeper.version + 1
FROM (
  SELECT d.keeper_id,
    (array_agg(c.email ORDER BY c.created_at DESC, c.id DESC) FILTER (WHERE c.email <> ''))[1] AS email,
    (array_agg(c.address ORDER BY c.created_at DESC, c.id DESC) FILTER (WHERE c.address <> ''))[1] AS address,
    (array_agg(c.vat_id ORDER BY c.created_at DESC, c.id DESC) FILTER (WHERE c.vat_id <> ''))[1] AS vat_id
  FROM customer_phone_duplicates d
  JOIN customer c ON c.organization_id = d.organization_id AND c.id = d.duplicate_id
  GROUP BY d.keeper_id
) extras WHERE keeper.id = extras.keeper_id;
--> statement-breakpoint
INSERT INTO project_customer (organization_id, project_id, customer_id)
SELECT pc.organization_id, pc.project_id, d.keeper_id
FROM project_customer pc
JOIN customer_phone_duplicates d ON d.organization_id = pc.organization_id AND d.duplicate_id = pc.customer_id
ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE project p SET version = p.version + 1
WHERE EXISTS (
  SELECT 1 FROM project_customer pc
  JOIN customer_phone_duplicates d ON d.organization_id = pc.organization_id AND d.duplicate_id = pc.customer_id
  WHERE pc.organization_id = p.organization_id AND pc.project_id = p.id
);
--> statement-breakpoint
DELETE FROM customer c USING customer_phone_duplicates d
WHERE c.organization_id = d.organization_id AND c.id = d.duplicate_id;
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_identity_unique" ON "customer" USING btree ("organization_id","normalized_name","normalized_phone");--> statement-breakpoint
ALTER TABLE "customer" DROP COLUMN "normalized_email";
