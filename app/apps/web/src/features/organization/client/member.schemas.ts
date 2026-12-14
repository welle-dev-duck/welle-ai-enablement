import { z } from "zod";
import { OrgRole } from "@/features/auth/shared/org-role.types";

// Better Auth owns these endpoints, so they are outside the Nest OpenAPI contract.
export const MemberRoleSchema = z.object({
  role: z.enum([OrgRole.ADMIN, OrgRole.MEMBER]),
});
export const InviteMemberSchema = MemberRoleSchema.extend({
  email: z.string().trim().pipe(z.email().max(254)),
});
