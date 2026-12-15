CREATE TABLE "course_seat_request" (
	"id" text PRIMARY KEY NOT NULL,
	"team_id" text NOT NULL,
	"requester_id" text,
	"request_id" text NOT NULL,
	"course" text NOT NULL,
	"quantity" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_order" ADD COLUMN "seat_request_id" text;--> statement-breakpoint
ALTER TABLE "course_seat_request" ADD CONSTRAINT "course_seat_request_team_id_organization_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_seat_request" ADD CONSTRAINT "course_seat_request_requester_id_user_id_fk" FOREIGN KEY ("requester_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_seat_request" ADD CONSTRAINT "course_seat_request_course_catalog_course_id_fk" FOREIGN KEY ("course") REFERENCES "public"."catalog_course"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "seat_request_retry" ON "course_seat_request" USING btree ("team_id","requester_id","request_id");--> statement-breakpoint
CREATE INDEX "seat_request_team" ON "course_seat_request" USING btree ("team_id","id");--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "course_order_seat_request_id_course_seat_request_id_fk" FOREIGN KEY ("seat_request_id") REFERENCES "public"."course_seat_request"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "course_order_team" ON "course_order" USING btree ("team_id","id");--> statement-breakpoint
CREATE UNIQUE INDEX "seat_request_filled_once" ON "course_order" USING btree ("seat_request_id") WHERE status = 'completed';