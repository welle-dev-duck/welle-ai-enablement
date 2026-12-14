export const ShowStatus = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
} as const;

export type ShowStatus = (typeof ShowStatus)[keyof typeof ShowStatus];
