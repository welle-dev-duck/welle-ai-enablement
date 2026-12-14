CREATE TABLE "estimating_work" (
	"outbox_id" text PRIMARY KEY NOT NULL,
	"project_id" text,
	"quote_id" text
);
--> statement-breakpoint
ALTER TABLE "estimating_work" ADD CONSTRAINT "estimating_work_outbox_id_work_outbox_id_fk" FOREIGN KEY ("outbox_id") REFERENCES "public"."work_outbox"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estimating_work" ADD CONSTRAINT "estimating_work_project_id_project_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."project"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "estimating_work" ADD CONSTRAINT "estimating_work_quote_id_quote_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quote"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "estimating_work_project_idx" ON "estimating_work" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "estimating_work_quote_idx" ON "estimating_work" USING btree ("quote_id");--> statement-breakpoint
LOCK TABLE "work_outbox" IN ACCESS EXCLUSIVE MODE;--> statement-breakpoint
INSERT INTO "estimating_work" ("outbox_id", "project_id", "quote_id")
SELECT "id", "project_id", "quote_id" FROM "work_outbox"
WHERE "project_id" IS NOT NULL OR "quote_id" IS NOT NULL;--> statement-breakpoint
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "work_outbox" AS event
    LEFT JOIN "estimating_work" AS link ON link.outbox_id = event.id
    WHERE (event.project_id IS NOT NULL OR event.quote_id IS NOT NULL)
      AND (link.project_id IS DISTINCT FROM event.project_id OR link.quote_id IS DISTINCT FROM event.quote_id)
  ) THEN
    RAISE EXCEPTION 'Estimating work associations did not backfill';
  END IF;
END;
$$;--> statement-breakpoint
CREATE FUNCTION delete_estimate_outbox() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM "work_outbox" AS event USING "estimating_work" AS link
  WHERE event.id = link.outbox_id AND (
    (TG_TABLE_NAME = 'project' AND link.project_id = OLD.id) OR
    (TG_TABLE_NAME = 'quote' AND link.quote_id = OLD.id)
  );
  RETURN OLD;
END;
$$;--> statement-breakpoint
CREATE TRIGGER project_delete_estimate_outbox BEFORE DELETE ON "project"
FOR EACH ROW EXECUTE FUNCTION delete_estimate_outbox();--> statement-breakpoint
CREATE TRIGGER quote_delete_estimate_outbox BEFORE DELETE ON "quote"
FOR EACH ROW EXECUTE FUNCTION delete_estimate_outbox();--> statement-breakpoint
ALTER TABLE "work_outbox" DROP COLUMN "project_id";--> statement-breakpoint
ALTER TABLE "work_outbox" DROP COLUMN "quote_id";
