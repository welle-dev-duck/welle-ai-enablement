CREATE TABLE "course_completion" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text NOT NULL,
	"course_id" text NOT NULL,
	"version" integer NOT NULL,
	"learner_name" text NOT NULL,
	"course_title" text NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_completion" ADD CONSTRAINT "course_completion_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_completion" ADD CONSTRAINT "course_completion_course_id_catalog_course_id_fk" FOREIGN KEY ("course_id") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_completion" ADD CONSTRAINT "course_completion_version_catalog_revision_version_fk" FOREIGN KEY ("version") REFERENCES "public"."catalog_revision"("version") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "completion_per_version" ON "course_completion" USING btree ("learner_id","course_id","version");