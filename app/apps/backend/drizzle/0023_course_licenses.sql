CREATE TABLE "course_order" (
	"id" text PRIMARY KEY NOT NULL,
	"buyer_id" text,
	"request_id" text NOT NULL,
	"team_id" text,
	"course" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price" integer NOT NULL,
	"currency" text DEFAULT 'HUF' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "course_batch" (
	"order_id" text PRIMARY KEY NOT NULL,
	"team_id" text,
	"course" text NOT NULL,
	"quantity" integer NOT NULL,
	"link" text NOT NULL,
	"disabled" boolean DEFAULT false NOT NULL,
	CONSTRAINT "course_batch_link_unique" UNIQUE("link")
);
--> statement-breakpoint
CREATE TABLE "course_license" (
	"id" text PRIMARY KEY NOT NULL,
	"learner_id" text,
	"course" text NOT NULL,
	"order_id" text NOT NULL,
	"claimed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "course_order_buyer_id_user_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_order" ADD CONSTRAINT "course_order_team_id_organization_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organization"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_batch" ADD CONSTRAINT "course_batch_order_id_course_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."course_order"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_batch" ADD CONSTRAINT "course_batch_team_id_organization_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."organization"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_license" ADD CONSTRAINT "course_license_learner_id_user_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "course_license" ADD CONSTRAINT "course_license_order_id_course_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."course_order"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "course_order_retry" ON "course_order" USING btree ("buyer_id","request_id");--> statement-breakpoint
CREATE UNIQUE INDEX "course_license_once" ON "course_license" USING btree ("learner_id","course");