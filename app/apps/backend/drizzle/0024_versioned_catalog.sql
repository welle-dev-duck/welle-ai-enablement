CREATE TABLE "catalog_course" (
	"id" text PRIMARY KEY NOT NULL
);
--> statement-breakpoint
CREATE TABLE "catalog_revision" (
	"id" text PRIMARY KEY NOT NULL,
	"version" integer NOT NULL,
	"courses" jsonb NOT NULL,
	CONSTRAINT "catalog_revision_version_unique" UNIQUE("version")
);
--> statement-breakpoint
-- Translate the two legacy slugs before enforcing the new relationships.
-- Any unknown course fails the migration instead of silently orphaning access.
INSERT INTO catalog_course (id) VALUES
 ('01a2771e-2811-78af-a430-f3b95550aeeb'),
 ('01a2771e-2811-7b07-a168-81136ee59e88');
--> statement-breakpoint
DO $verify$
BEGIN
 IF EXISTS (
   SELECT 1 FROM course_order o
   JOIN (SELECT order_id, course FROM course_license
         UNION ALL SELECT order_id, course FROM course_batch) AS access
   ON access.order_id = o.id WHERE access.course <> o.course
 ) THEN
   RAISE EXCEPTION 'Pilot course and order disagree' USING ERRCODE = '23514';
 END IF;
END $verify$;
--> statement-breakpoint
UPDATE course_order SET course = CASE course
 WHEN 'llm-fundamentals' THEN '01a2771e-2811-78af-a430-f3b95550aeeb'
 WHEN 'ai-engineering-crash-course' THEN '01a2771e-2811-7b07-a168-81136ee59e88'
 ELSE course END;
--> statement-breakpoint
UPDATE course_batch b SET course = o.course FROM course_order o WHERE b.order_id = o.id;
--> statement-breakpoint
UPDATE course_license l SET course = o.course FROM course_order o WHERE l.order_id = o.id;
--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "course_order_course_catalog_course_id_fk" FOREIGN KEY ("course") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_batch" ADD CONSTRAINT "course_batch_course_catalog_course_id_fk" FOREIGN KEY ("course") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_license" ADD CONSTRAINT "course_license_course_catalog_course_id_fk" FOREIGN KEY ("course") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;
