CREATE TABLE "team_join_code" (
	"team_id" text PRIMARY KEY NOT NULL,
	"code" uuid NOT NULL,
	CONSTRAINT "team_join_code_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "team_join_request" (
	"id" uuid PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"user_id" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" text
);
--> statement-breakpoint
ALTER TABLE "team_join_code" ADD CONSTRAINT "team_join_code_team_id_organization_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_request" ADD CONSTRAINT "team_join_request_team_id_organization_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_request" ADD CONSTRAINT "team_join_request_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_join_request" ADD CONSTRAINT "team_join_request_decided_by_user_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "join_pending" ON "team_join_request" USING btree ("team_id","user_id") WHERE "team_join_request"."status"='pending';--> statement-breakpoint
CREATE INDEX "join_team" ON "team_join_request" USING btree ("team_id","id");--> statement-breakpoint
CREATE INDEX "join_user" ON "team_join_request" USING btree ("user_id","id");--> statement-breakpoint
CREATE UNIQUE INDEX "member_team_person" ON "member" USING btree ("organization_id","user_id");