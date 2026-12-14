ALTER TABLE "quote" ADD COLUMN "recognized_details" jsonb;
--> statement-breakpoint
DELETE FROM "work_outbox" AS job
USING "workflow_operation" AS operation
WHERE operation."kind" = 'materials'
  AND job."kind" = 'estimating.workflow.requested'
  AND job."payload"->>'operationId' = operation."id"::text;
--> statement-breakpoint
DELETE FROM "project_audit"
WHERE "metadata"->>'kind' = 'materials' AND "metadata" ? 'operationId';
--> statement-breakpoint
DELETE FROM "workflow_operation" WHERE "kind" = 'materials';
