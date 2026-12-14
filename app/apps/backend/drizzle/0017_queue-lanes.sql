DROP INDEX "work_outbox_due_idx";--> statement-breakpoint
ALTER TABLE "work_outbox" ADD COLUMN "queue_name" text DEFAULT 'work' NOT NULL;--> statement-breakpoint
ALTER TABLE "work_outbox" ADD COLUMN "recovered_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "work_outbox_terminal_idx" ON "work_outbox" USING btree (coalesce("failed_at", "processed_at"),"id") WHERE "work_outbox"."failed_at" is not null or "work_outbox"."processed_at" is not null;--> statement-breakpoint
CREATE INDEX "work_outbox_due_idx" ON "work_outbox" USING btree ("queue_name",coalesce("leased_until", "created_at"),"id") WHERE "work_outbox"."processed_at" is null and "work_outbox"."failed_at" is null;