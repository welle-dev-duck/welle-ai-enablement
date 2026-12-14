export const StorageBackend = {
  LOCAL: 'local',
  S3: 's3',
} as const;

export type StorageBackend =
  (typeof StorageBackend)[keyof typeof StorageBackend];
