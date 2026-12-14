import type {
  ClaimUploadInput,
  ClaimedUpload,
  CreateUploadInput,
  DownloadTarget,
  UploadTarget,
} from '../types/storage.types.js';
import type { AppTransaction } from '../../database/types/database.types.js';
import type { StoragePurpose } from '../types/storage-purpose.types.js';

export interface Storage {
  write(key: string, data: Uint8Array, contentType: string): Promise<void>;
  claimUpload(input: ClaimUploadInput): Promise<ClaimedUpload>;
  consumeAttachment(
    tx: AppTransaction,
    upload: Pick<ClaimedUpload, 'cleanupIntentId' | 'key'>,
  ): Promise<void>;
  stagedKey(
    input: Pick<ClaimUploadInput, 'uploadIntentId' | 'ownerId' | 'purpose'>,
  ): Promise<string | undefined>;
  scheduleDeletion(
    tx: AppTransaction,
    input: { key: string; ownerId: string; purpose: StoragePurpose },
  ): Promise<void>;
  createDownloadUrl(key: string): Promise<DownloadTarget>;
  createUpload(input: CreateUploadInput): Promise<UploadTarget>;
  delete(key: string): Promise<void>;
}
