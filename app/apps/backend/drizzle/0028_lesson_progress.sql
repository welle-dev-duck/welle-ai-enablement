CREATE TABLE "lesson_progress" (
	"learner_id" text NOT NULL,
	"course_id" text NOT NULL,
	"lesson_id" text NOT NULL,
	"first_version" integer NOT NULL,
	"position" integer NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "lesson_progress_learner_id_course_id_lesson_id_pk" PRIMARY KEY("learner_id","course_id","lesson_id"),
	CONSTRAINT "lesson_position_valid" CHECK ("lesson_progress"."position" >= 0)
);
--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_course_id_catalog_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_progress" ADD CONSTRAINT "lesson_progress_first_version_catalog_revision_version_fk" FOREIGN KEY ("first_version") REFERENCES "public"."catalog_revision"("version") ON DELETE no action ON UPDATE no action;