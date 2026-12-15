CREATE TABLE "assessment_attempt" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"course_id" text NOT NULL,
	"version" integer NOT NULL,
	"assessment_id" text NOT NULL,
	"request_id" text NOT NULL,
	"answers" integer[] NOT NULL,
	"score" integer NOT NULL,
	"passed" boolean,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_course_id_catalog_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "assessment_attempt" ADD CONSTRAINT "assessment_attempt_version_catalog_revision_version_fk" FOREIGN KEY ("version") REFERENCES "public"."catalog_revision"("version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "assessment_history" ON "assessment_attempt" USING btree ("learner_id","course_id","assessment_id","id");--> statement-breakpoint
CREATE UNIQUE INDEX "assessment_retry" ON "assessment_attempt" USING btree ("learner_id","request_id");