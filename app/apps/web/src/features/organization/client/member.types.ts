import { OrgRole } from "@/features/auth/shared/org-role.types";
import type { authClient } from "@/features/auth/client/auth-client";

export type ListedMember = NonNullable<
  Awaited<ReturnType<typeof authClient.organization.listMembers>>["data"]
>["members"][number];
export const MemberActivityKeys: Readonly<Record<string, string>> = {
  "project.created": "projectCreated",
  "project.updated": "projectUpdated",
  "project.archived": "projectArchived",
  "project.restored": "projectRestored",
  "project.deleted": "projectDeleted",
  "quote.created": "quoteCreated",
  "quote.updated": "quoteUpdated",
  "quote.prepared": "quotePrepared",
  "quote.moved": "quoteMoved",
  "quote.deleted": "quoteDeleted",
  "offer.published": "offerPublished",
  "offer.revoked": "offerRevoked",
  "offer.decided": "offerDecided",
  "workflow.started": "workflowStarted",
  "workflow.completed": "workflowCompleted",
  "workflow.failed": "workflowFailed",
  "member.joined": "joined",
  "member.role.changed": "roleChanged",
  "member.removed": "removed",
  "member.invited": "invited",
  "invitation.canceled": "invitationCanceled",
} as const;

export const PAGE_SIZE = 5;

export const assignableRoles = [
  { value: OrgRole.MEMBER, label: "Tag" },
  { value: OrgRole.ADMIN, label: "Adminisztrátor" },
] as const;

export const memberRoleFilters = [
  { value: "all", label: "app.features.organization.members.allRoles" },
  { value: OrgRole.OWNER, label: "Tulajdonos" },
  { value: OrgRole.ADMIN, label: "Adminisztrátor" },
  { value: OrgRole.MEMBER, label: "Tag" },
] as const;

export const invitationStatuses = [
  { value: "all", label: "app.features.organization.members.allStatuses" },
  { value: "pending", label: "Függőben" },
  { value: "accepted", label: "app.features.organization.members.accepted" },
  { value: "rejected", label: "Elutasítva" },
  { value: "canceled", label: "Visszavonva" },
] as const;

export const roleLabels: Record<string, string> = {
  owner: "Tulajdonos",
  admin: "Adminisztrátor",
  member: "Tag",
};
