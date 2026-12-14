export const OrgRole = {
  OWNER: 'owner',
  ADMIN: 'admin',
  MEMBER: 'member',
} as const;

export type OrgRole = (typeof OrgRole)[keyof typeof OrgRole];

export const OrganizationAuthorization = {
  ROLES_METADATA: 'welle.organization.roles',
} as const;

export const UserRole = {
  ADMIN: 'admin',
  USER: 'user',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];
