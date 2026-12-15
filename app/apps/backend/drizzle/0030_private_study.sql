CREATE TABLE "study_entry" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"course_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"position" integer NOT NULL,
	"kind" text NOT NULL,
	"text" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "study_entry" ADD CONSTRAINT "study_entry_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_entry" ADD CONSTRAINT "study_entry_course_id_catalog_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "study_by_lesson" ON "study_entry" USING btree ("learner_id","course_id","lesson_id","id");