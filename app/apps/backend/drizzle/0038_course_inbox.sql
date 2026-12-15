CREATE TABLE "course_notice" (
	"id" uuid PRIMARY KEY NOT NULL,
	"recipient" text NOT NULL,
	"outcome" text NOT NULL,
	"subject" text NOT NULL,
	"detail" text NOT NULL,
	"href" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "course_notice_recipient_outcome_unique" UNIQUE("recipient","outcome")
);
--> statement-breakpoint
ALTER TABLE "course_notice" ADD CONSTRAINT "course_notice_recipient_user_id_fk" FOREIGN KEY ("recipient") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "course_notice_inbox" ON "course_notice" USING btree ("recipient","id");