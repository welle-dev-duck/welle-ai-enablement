import type { StoragePurpose } from '../types/storage-purpose.types.js';

export type FileMetadata = {
  contentLength?: number;
  contentType?: string;
};

export type CreateUploadInput = {
  contentType: string;
  extension: string;
  ownerId: string;
  purpose: StoragePurpose;
};

export type UploadTarget = {
  expiresAt: Date;
  headers: Record<string, string>;
  method: 'PUT';
  uploadIntentId: string;
  url: string;
};

export type DownloadTarget = { expiresAt: Date; url: string };

export type ClaimUploadInput = {
  maximumBytes: number;
  ownerId: string;
  purpose: StoragePurpose;
  uploadIntentId: string;
};

export type ClaimedUpload = {
  cleanupIntentId: string;
  contents: Uint8Array;
  metadata: FileMetadata;
  key: string;
};

export const StorageLifecycle = {
  MIN_ATTACHMENT_LEASE_MS: 300000,
  CLEANUP_BATCH_SIZE: 100,
} as const;
export type UploadIntentInsert =
  typeof import('../models/storage.schema.js').storageUploadIntent.$inferInsert;
