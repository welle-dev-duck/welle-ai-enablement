ALTER TABLE "course_order" ADD COLUMN "buyer_email" text;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "team_name" text;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "course_title" text;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "course_slug" text;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "catalog_version" integer;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "status" text DEFAULT 'completed' NOT NULL;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "fulfillment_id" text;--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "total" bigint GENERATED ALWAYS AS ("unit_price"::bigint * "quantity") STORED;
--> statement-breakpoint
-- The batch key is the order ID. Only a personal order's own license is its fulfillment.
UPDATE course_order o SET fulfillment_id = o.id
WHERE EXISTS (SELECT 1 FROM course_batch b WHERE b.order_id = o.id);
--> statement-breakpoint
UPDATE course_order o SET fulfillment_id = l.id
FROM course_license l WHERE l.order_id = o.id AND o.fulfillment_id IS NULL
  AND o.team_id IS NULL AND l.learner_id IS NOT DISTINCT FROM o.buyer_id;
