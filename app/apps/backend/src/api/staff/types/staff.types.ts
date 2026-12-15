export const StaffRole = { SUPPORT: 'support', SUPER: 'super' } as const;
export type StaffRole = (typeof StaffRole)[keyof typeof StaffRole];
export const AccessAction = {
  SUPPORT: 'support',
  SUPER: 'super',
  REVOKE: 'revoke',
  SUSPEND: 'suspend',
  RESTORE: 'restore',
} as const;
export type AccessAction = (typeof AccessAction)[keyof typeof AccessAction];
export const StaffAction = {
  UPDATE: 'catalog.update',
  GRANT: 'license.grant',
  REPLACE: 'link.replace',
} as const;
export type StaffAction =
  `access.${AccessAction}` | (typeof StaffAction)[keyof typeof StaffAction];
