CREATE TABLE "personal_workspace" (
	"owner_id" text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "personal_workspace_id" text;--> statement-breakpoint
ALTER TABLE "personal_workspace" ADD CONSTRAINT "personal_workspace_owner_id_user_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "course_order_personal_workspace_id_personal_workspace_owner_id_fk" FOREIGN KEY ("personal_workspace_id") REFERENCES "public"."personal_workspace"("owner_id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "personal_order_owner" CHECK ("course_order"."personal_workspace_id" IS NULL OR ("course_order"."personal_workspace_id" = "course_order"."buyer_id" AND "course_order"."team_id" IS NULL AND "course_order"."quantity" = 1));
--> statement-breakpoint
-- Deleted teams leave a batch behind even when their foreign key was cleared.
INSERT INTO personal_workspace(owner_id)
SELECT DISTINCT o.buyer_id FROM course_order o
WHERE o.team_id IS NULL AND o.buyer_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM course_batch b WHERE b.order_id = o.id);
--> statement-breakpoint
UPDATE course_order o SET personal_workspace_id = o.buyer_id
WHERE o.team_id IS NULL AND o.buyer_id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM course_batch b WHERE b.order_id = o.id);
