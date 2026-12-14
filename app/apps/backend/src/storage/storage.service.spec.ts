import { UploadIntentsRepository } from './repositories/upload-intents.repository.js';
import { DrizzleUnitOfWork } from '../database/repositories/drizzle-unit-of-work.js';
import type { AppDatabase } from '../database/types/database.types.js';
import { StorageFileNotFoundError } from '@nestjs/storage';
import { isUUID } from 'class-validator';
import { randomUUIDv7 } from 'node:crypto';
import { Readable } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';

import { StorageService } from './storage.service.js';
import { StoragePurpose } from './types/storage-purpose.types.js';

describe(StorageService.name, () => {
  const config = {
    get: vi.fn(
      (key: string) =>
        ({
          FILE_UPLOAD_CLEANUP_INTERVAL_SECONDS: '900',
          FILE_UPLOAD_RETENTION_SECONDS: '3600',
          STORAGE_DOWNLOAD_URL_EXPIRES_IN_SECONDS: '300',
          STORAGE_UPLOAD_URL_EXPIRES_IN_SECONDS: '120',
        })[key],
    ),
  };

  it('creates a transient intent and a UUIDv7 object key', async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    const database = { insert: vi.fn(() => ({ values })) };
    const disk = {
      signedUpload: vi.fn().mockResolvedValue({
        url: 'https://upload',
        method: 'PUT',
        headers: {},
        expiresAt: new Date(),
      }),
    };
    const service = new StorageService(
      new UploadIntentsRepository(database as unknown as AppDatabase),
      disk as unknown as ConstructorParameters<typeof StorageService>[1],
      config as unknown as ConstructorParameters<typeof StorageService>[2],
      new DrizzleUnitOfWork(database as unknown as AppDatabase),
    );

    const target = await service.createUpload({
      contentType: 'image/png',
      extension: 'png',
      ownerId: 'org_1',
      purpose: StoragePurpose.SHOW_BANNER,
    });

    expect(isUUID(target.uploadIntentId, '7')).toBe(true);
    const inserted = values.mock.calls[0]![0] as { id: string; key: string };
    expect(inserted.id).toBe(target.uploadIntentId);
    expect(
      isUUID(inserted.key.split('/').at(-1)!.replace('.png', ''), '7'),
    ).toBe(true);
  });

  it('claims only the matching owner and returns provider metadata', async () => {
    const intent = {
      id: 'intent',
      key: 'show-banners/org_1/file.png',
      ownerId: 'org_1',
      purpose: StoragePurpose.SHOW_BANNER,
      expiresAt: new Date(Date.now() + 60_000),
    };
    const limit = vi.fn().mockResolvedValue([intent]);
    const where = vi.fn(() => ({ limit }));
    const database = {
      select: vi.fn(() => ({ from: vi.fn(() => ({ where })) })),
      delete: vi.fn(() => ({
        where: vi.fn(() => ({
          returning: vi.fn().mockResolvedValue([{ id: 'intent' }]),
        })),
      })),
    };
    const values = vi.fn().mockResolvedValue(undefined);
    Object.assign(database, {
      insert: vi.fn(() => ({ values })),
      transaction: async (work: (tx: typeof database) => unknown) =>
        work(database),
    });
    const disk = {
      copy: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
      stat: vi.fn().mockResolvedValue({ size: 8, contentType: 'image/png' }),
      get: vi
        .fn()
        .mockResolvedValue({ body: Readable.from([Buffer.from('signature')]) }),
    };
    const service = new StorageService(
      new UploadIntentsRepository(database as unknown as AppDatabase),
      disk as unknown as ConstructorParameters<typeof StorageService>[1],
      config as unknown as ConstructorParameters<typeof StorageService>[2],
      new DrizzleUnitOfWork(database as unknown as AppDatabase),
    );

    const upload = await service.claimUpload({
      uploadIntentId: 'intent',
      ownerId: 'org_1',
      purpose: StoragePurpose.SHOW_BANNER,
      maximumBytes: 12,
    });

    expect(upload.key).not.toBe(intent.key);
    expect(isUUID(upload.key.split('/').at(-1)!.replace('.png', ''), '7')).toBe(
      true,
    );
    expect(isUUID(upload.cleanupIntentId, '7')).toBe(true);
    expect(disk.copy).toHaveBeenCalledWith(intent.key, upload.key);
    expect(upload.metadata).toEqual({
      contentLength: 8,
      contentType: 'image/png',
    });
    expect(database.delete).toHaveBeenCalledOnce();
  });

  it('removes expired intents even when their objects were never uploaded', async () => {
    const expired = {
      id: randomUUIDv7(),
      key: `${StoragePurpose.QUOTE_DOCUMENT}/${randomUUIDv7()}/${randomUUIDv7()}.pdf`,
    };
    const removeIntent = vi.fn().mockResolvedValue(undefined);
    const database = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([expired]),
            for: vi.fn().mockResolvedValue([expired]),
          })),
        })),
      })),
      delete: vi.fn(() => ({ where: removeIntent })),
    };
    Object.assign(database, {
      transaction: async (work: (tx: typeof database) => unknown) =>
        work(database),
    });
    const disk = {
      delete: vi
        .fn()
        .mockRejectedValue(new StorageFileNotFoundError(expired.key)),
    };
    const service = new StorageService(
      new UploadIntentsRepository(database as unknown as AppDatabase),
      disk as unknown as ConstructorParameters<typeof StorageService>[1],
      config as unknown as ConstructorParameters<typeof StorageService>[2],
      new DrizzleUnitOfWork(database as unknown as AppDatabase),
    );
    await service.cleanupExpiredUploads();
    expect(disk.delete).toHaveBeenCalledWith(expired.key);
    expect(removeIntent).toHaveBeenCalledOnce();
  });

  it('keeps expired intents for retry when storage deletion fails', async () => {
    const expired = {
      id: randomUUIDv7(),
      key: `${StoragePurpose.QUOTE_DOCUMENT}/${randomUUIDv7()}/${randomUUIDv7()}.pdf`,
    };
    const removeIntent = vi.fn();
    const database = {
      select: vi.fn(() => ({
        from: vi.fn(() => ({
          where: vi.fn(() => ({
            limit: vi.fn().mockResolvedValue([expired]),
            for: vi.fn().mockResolvedValue([expired]),
          })),
        })),
      })),
      delete: vi.fn(() => ({ where: removeIntent })),
    };
    Object.assign(database, {
      transaction: async (work: (tx: typeof database) => unknown) =>
        work(database),
    });
    const disk = {
      delete: vi.fn().mockRejectedValue(new Error('Storage unavailable')),
    };
    const service = new StorageService(
      new UploadIntentsRepository(database as unknown as AppDatabase),
      disk as unknown as ConstructorParameters<typeof StorageService>[1],
      config as unknown as ConstructorParameters<typeof StorageService>[2],
      new DrizzleUnitOfWork(database as unknown as AppDatabase),
    );
    await service.cleanupExpiredUploads();
    expect(disk.delete).toHaveBeenCalledWith(expired.key);
    expect(database.delete).not.toHaveBeenCalled();
  });
});
