CREATE TABLE "practice_attempt" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"course_id" text NOT NULL,
	"version" integer NOT NULL,
	"practice_id" text NOT NULL,
	"choice" integer NOT NULL,
	"answer" text NOT NULL,
	"solution" text NOT NULL,
	"tests" jsonb NOT NULL,
	"passed" boolean NOT NULL
);
--> statement-breakpoint
ALTER TABLE "practice_attempt" ADD CONSTRAINT "practice_attempt_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_attempt" ADD CONSTRAINT "practice_attempt_course_id_catalog_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_attempt" ADD CONSTRAINT "practice_attempt_version_catalog_revision_version_fk" FOREIGN KEY ("version") REFERENCES "public"."catalog_revision"("version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_history" ON "practice_attempt" USING btree ("learner_id","course_id","practice_id","id");