DELETE FROM "work_outbox"
WHERE "queue_name" = 'work-ai'
   OR "kind" IN (
     'agent.usage',
     'agent-demo.summary',
     'estimating.workflow.requested',
     'estimating.draft-generation.requested',
     'estimating.transcription.requested',
     'estimating.recognition.requested'
   );--> statement-breakpoint
DROP TABLE "workflow_operation";--> statement-breakpoint
DROP TABLE "agent_message";--> statement-breakpoint
DROP TABLE "agent_run";--> statement-breakpoint
DROP TABLE "agent_summary_job";--> statement-breakpoint
DROP TABLE "agent_todo";--> statement-breakpoint
DROP TABLE "agent_usage";--> statement-breakpoint
DROP TABLE "agent_conversation";--> statement-breakpoint
UPDATE "quote" SET "lines" = (
  SELECT jsonb_agg(line - 'factId' - 'origin' - 'edited' ORDER BY position)
  FROM jsonb_array_elements("quote"."lines") WITH ORDINALITY AS positions(line, position)
)
WHERE EXISTS (
  SELECT 1 FROM jsonb_array_elements("quote"."lines") AS positions(line)
  WHERE line ?| ARRAY['factId', 'origin', 'edited']
);--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "facts";--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "recognized_details";--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "dismissed";--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "embedding";--> statement-breakpoint
ALTER TABLE "quote" DROP COLUMN "embedding_version";--> statement-breakpoint
DROP EXTENSION IF EXISTS vector;
