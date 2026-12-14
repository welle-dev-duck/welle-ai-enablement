export const OrgRole = {
  OWNER: "owner",
  ADMIN: "admin",
  MEMBER: "member",
} as const;

export type OrgRole = (typeof OrgRole)[keyof typeof OrgRole];
export type AssignableOrgRole = Exclude<OrgRole, typeof OrgRole.OWNER>;

export function hasOrgRole(
  value: string | undefined,
  roles: readonly OrgRole[],
) {
  const assigned = new Set(value?.split(",").map((role) => role.trim()) ?? []);
  return roles.some((role) => assigned.has(role));
}
