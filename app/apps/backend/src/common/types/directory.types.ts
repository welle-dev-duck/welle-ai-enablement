export const DirectoryStatus = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  ALL: 'all',
} as const;
export type DirectoryStatus =
  (typeof DirectoryStatus)[keyof typeof DirectoryStatus];
