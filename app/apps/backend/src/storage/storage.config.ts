import { ConfigService } from '@nestjs/config';
import { LocalDisk, S3Disk, type StorageModuleOptions } from '@nestjs/storage';

import { StorageBackend } from './types/storage-backend.types.js';

export function createStorageOptions(
  config: ConfigService,
): StorageModuleOptions {
  const backend =
    config.get<StorageBackend>('STORAGE_DRIVER') ?? StorageBackend.S3;
  if (backend === StorageBackend.LOCAL) {
    const signingKey = config.get<string>('STORAGE_SIGNING_KEY');
    if (!signingKey || signingKey.length < 32) {
      throw new Error(
        'STORAGE_SIGNING_KEY must contain at least 32 characters for local storage.',
      );
    }
    const baseUrl = new URL(
      '/api/storage/files',
      config.getOrThrow<string>('AUTH_BASE_URL'),
    );
    return {
      default: 'default',
      disks: {
        default: new LocalDisk({
          root: config.get<string>('STORAGE_LOCAL_ROOT') ?? '.storage',
          signedUrls: { baseUrl, keys: [signingKey] },
        }),
      },
    };
  }

  return {
    default: 'default',
    disks: {
      default: new S3Disk({
        bucket: config.getOrThrow<string>('S3_BUCKET'),
        region: config.getOrThrow<string>('S3_REGION'),
        endpoint: config.get<string>('S3_ENDPOINT'),
        forcePathStyle: config.get<string>('S3_FORCE_PATH_STYLE') === 'true',
        credentials: {
          accessKeyId: config.getOrThrow<string>('S3_ACCESS_KEY_ID'),
          secretAccessKey: config.getOrThrow<string>('S3_SECRET_ACCESS_KEY'),
        },
      }),
    },
  };
}
