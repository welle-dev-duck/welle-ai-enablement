CREATE INDEX "member_activity_org_user_id_idx" ON "member_activity" USING btree ("organization_id","user_id","id");--> statement-breakpoint
CREATE INDEX "project_audit_org_id_idx" ON "project_audit" USING btree ("organization_id","id");--> statement-breakpoint
CREATE INDEX "project_audit_project_id_idx" ON "project_audit" USING btree ("organization_id","project_id","id");--> statement-breakpoint
CREATE INDEX "project_audit_user_id_idx" ON "project_audit" USING btree ("organization_id","user_id","id");