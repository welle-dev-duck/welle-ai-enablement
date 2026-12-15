CREATE TABLE "course_certificate" (
	"completion_id" text PRIMARY KEY NOT NULL,
	"pdf" "bytea" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_certificate" ADD CONSTRAINT "course_certificate_completion_id_course_completion_id_fk" FOREIGN KEY ("completion_id") REFERENCES "public"."course_completion"("id") ON DELETE cascade ON UPDATE no action;