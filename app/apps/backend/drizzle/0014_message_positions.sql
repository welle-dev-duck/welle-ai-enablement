ALTER TABLE "agent_message" ADD COLUMN "position" integer;
--> statement-breakpoint
WITH ordered AS (
  SELECT m.id, row_number() OVER (
    PARTITION BY m.conversation_id ORDER BY r.started_at, m.run_id,
      CASE WHEN m.role = 'user' THEN 0 ELSE 1 END, m.id
  ) AS position
  FROM agent_message m JOIN agent_run r ON r.id = m.run_id
)
UPDATE agent_message m SET position = ordered.position FROM ordered WHERE m.id = ordered.id;
--> statement-breakpoint
ALTER TABLE "agent_message" ALTER COLUMN "position" SET NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "agent_message_position_unique" ON "agent_message" USING btree ("conversation_id","position");
