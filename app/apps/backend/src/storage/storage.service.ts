import { Inject } from '@nestjs/common';
import { UNIT_OF_WORK } from '../database/database.tokens.js';
import type { UnitOfWork } from '../database/interfaces/unit-of-work.interface.js';
import { UploadIntentsRepository } from './repositories/upload-intents.repository.js';
import { randomUUIDv7 } from 'node:crypto';

import {
  BadRequestException,
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StorageDisk, StorageFileNotFoundError } from '@nestjs/storage';

import { ProcessRole } from '../config/types/process-role.types.js';
import type { BoundedAssetReader } from './interfaces/bounded-asset-reader.interface.js';
import type { Storage } from './interfaces/storage.interface.js';
import type {
  ClaimUploadInput,
  ClaimedUpload,
  CreateUploadInput,
} from './types/storage.types.js';
import { StorageLifecycle } from './types/storage.types.js';
import type { AppTransaction } from '../database/types/database.types.js';
import type { StoragePurpose } from './types/storage-purpose.types.js';

@Injectable()
export class StorageService
  implements Storage, BoundedAssetReader, OnModuleInit, OnApplicationShutdown
{
  private readonly cleanupIntervalMilliseconds: number;
  private readonly cleanupEnabled: boolean;
  private readonly downloadUrlExpiresInMilliseconds: number;
  private readonly logger = new Logger(StorageService.name);
  private readonly retentionMilliseconds: number;
  private readonly uploadUrlExpiresInMilliseconds: number;
  private cleanupTimer?: NodeJS.Timeout;

  constructor(
    private readonly intents: UploadIntentsRepository,
    private readonly disk: StorageDisk,
    config: ConfigService,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {
    const role =
      config.get<ProcessRole>('PROCESS_ROLE') ?? ProcessRole.COMBINED;
    this.cleanupEnabled =
      role === ProcessRole.COMBINED || role === ProcessRole.WORKER;
    this.cleanupIntervalMilliseconds =
      Number(config.get('FILE_UPLOAD_CLEANUP_INTERVAL_SECONDS') ?? 900) * 1_000;
    this.downloadUrlExpiresInMilliseconds =
      Number(config.get('STORAGE_DOWNLOAD_URL_EXPIRES_IN_SECONDS') ?? 300) *
      1_000;
    this.retentionMilliseconds =
      Number(config.get('FILE_UPLOAD_RETENTION_SECONDS') ?? 3_600) * 1_000;
    this.uploadUrlExpiresInMilliseconds =
      Number(config.get('STORAGE_UPLOAD_URL_EXPIRES_IN_SECONDS') ?? 120) *
      1_000;
  }

  async createUpload(input: CreateUploadInput) {
    assertPathSegment(input.ownerId, 'owner ID');
    assertExtension(input.extension);
    const uploadIntentId = randomUUIDv7();
    const key = `${input.purpose}/${input.ownerId}/${randomUUIDv7()}.${input.extension.toLowerCase()}`;
    const target = await this.disk.signedUpload(key, {
      contentType: input.contentType,
      expiresIn: this.uploadUrlExpiresInMilliseconds,
    });
    await this.intents.insert({
      id: uploadIntentId,
      key,
      purpose: input.purpose,
      ownerId: input.ownerId,
      expiresAt: new Date(
        Math.max(
          Date.now() + this.retentionMilliseconds,
          target.expiresAt.getTime(),
        ),
      ),
    });
    return { ...target, uploadIntentId };
  }

  async claimUpload(input: ClaimUploadInput) {
    if (!Number.isSafeInteger(input.maximumBytes) || input.maximumBytes <= 0) {
      throw new BadRequestException(
        'The maximum byte count must be a positive integer.',
      );
    }
    const intent = await this.intents.find(input);
    if (!intent || intent.expiresAt <= new Date()) {
      throw new BadRequestException(
        'Upload the file first or request a new upload URL.',
      );
    }

    const extension = intent.key.slice(intent.key.lastIndexOf('.') + 1);
    assertExtension(extension);
    const key = `${input.purpose}/${input.ownerId}/${randomUUIDv7()}.${extension}`;
    const cleanupIntentId = randomUUIDv7();
    await this.intents.insert({
      id: cleanupIntentId,
      key,
      purpose: input.purpose,
      ownerId: input.ownerId,
      expiresAt: new Date(
        Date.now() +
          Math.max(
            this.retentionMilliseconds,
            StorageLifecycle.MIN_ATTACHMENT_LEASE_MS,
          ),
      ),
    });
    try {
      // A presigned PUT can be replayed until expiry. Never attach its writable key.
      await this.disk.copy(intent.key, key);
      const [metadata, download] = await Promise.all([
        this.disk.stat(key),
        this.disk.get(key, {
          range: { start: 0, end: input.maximumBytes - 1 },
        }),
      ]);
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of download.body) {
        const buffer = Buffer.from(chunk).subarray(
          0,
          input.maximumBytes - bytes,
        );
        chunks.push(buffer);
        bytes += buffer.length;
        if (bytes >= input.maximumBytes) break;
      }
      const claimed = await this.intents.claimAndScheduleCleanup({
        id: intent.id,
        key: intent.key,
        purpose: input.purpose,
        ownerId: input.ownerId,
        expiresAt: intent.expiresAt,
      });
      if (!claimed)
        throw new BadRequestException(
          'This upload was already claimed or expired. Request a new upload URL.',
        );
      return {
        key,
        cleanupIntentId,
        contents: new Uint8Array(Buffer.concat(chunks)),
        metadata: {
          contentLength: metadata.size,
          contentType: metadata.contentType,
        },
      };
    } catch (error) {
      try {
        await this.delete(key);
        await this.intents.remove(cleanupIntentId);
      } catch {
        this.logger.warn('Failed upload promotion remains queued for cleanup.');
      }
      if (error instanceof StorageFileNotFoundError)
        throw new BadRequestException('The uploaded object was not found.');
      throw error;
    }
  }

  async consumeAttachment(
    tx: AppTransaction,
    upload: Pick<ClaimedUpload, 'cleanupIntentId' | 'key'>,
  ) {
    if (!(await this.intents.consumeAttachment(tx, upload)))
      throw new BadRequestException(
        'The upload attachment expired. Please upload the file again.',
      );
  }

  stagedKey(
    input: Pick<ClaimUploadInput, 'uploadIntentId' | 'ownerId' | 'purpose'>,
  ) {
    return this.intents.stagedKey(input);
  }

  async scheduleDeletion(
    tx: AppTransaction,
    input: { key: string; ownerId: string; purpose: StoragePurpose },
  ) {
    await this.intents.insert(
      { ...input, id: randomUUIDv7(), expiresAt: new Date() },
      tx,
    );
  }

  async createDownloadUrl(key: string) {
    const expiresAt = new Date(
      Date.now() + this.downloadUrlExpiresInMilliseconds,
    );
    const url = await this.disk.signedUrl(key, {
      disposition: 'inline',
      expiresIn: this.downloadUrlExpiresInMilliseconds,
    });
    return { url, expiresAt };
  }

  async delete(key: string) {
    try {
      await this.disk.delete(key);
    } catch (error) {
      if (!(error instanceof StorageFileNotFoundError)) throw error;
    }
  }

  async write(key: string, data: Uint8Array, contentType: string) {
    await this.disk.put(key, data, {
      contentType,
      contentLength: data.byteLength,
    });
  }

  async read(key: string, maximumBytes: number) {
    try {
      const metadata = await this.disk.stat(key);
      if (metadata.size > maximumBytes)
        throw new BadRequestException('Document exceeds the size limit.');
      if (metadata.size === 0) return new Uint8Array();
      // Read one extra byte so a file that grows after stat cannot be silently truncated.
      const download = await this.disk.get(key, {
        range: { start: 0, end: maximumBytes },
      });
      const chunks: Buffer[] = [];
      let bytes = 0;
      for await (const chunk of download.body) {
        const buffer = Buffer.from(chunk);
        bytes += buffer.length;
        if (bytes > maximumBytes)
          throw new BadRequestException('Document exceeds the size limit.');
        chunks.push(buffer);
      }
      return new Uint8Array(Buffer.concat(chunks));
    } catch (error) {
      if (error instanceof StorageFileNotFoundError) return null;
      throw error;
    }
  }

  onModuleInit() {
    if (!this.cleanupEnabled) return;
    this.scheduleCleanup();
    this.cleanupTimer = setInterval(
      () => this.scheduleCleanup(),
      this.cleanupIntervalMilliseconds,
    );
    this.cleanupTimer.unref();
  }

  onApplicationShutdown() {
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
  }

  async cleanupExpiredUploads() {
    const expired = await this.intents.expired();
    for (const candidate of expired) {
      try {
        await this.unitOfWork.run(async (transaction) => {
          // Serialize cleanup with attachment; other workers skip this lease.
          const intent = await this.intents.lockExpired(
            transaction,
            candidate.id,
          );
          if (!intent) return;
          await this.delete(intent.key);
          await this.intents.remove(intent.id, transaction);
        });
      } catch (error) {
        this.logger.error(
          `Could not clean up upload intent ${candidate.id}.`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    }
  }

  private scheduleCleanup() {
    void this.cleanupExpiredUploads().catch((error: unknown) => {
      this.logger.error(
        'Could not query expired upload intents.',
        error instanceof Error ? error.stack : undefined,
      );
    });
  }
}

function assertExtension(extension: string) {
  if (!/^[A-Za-z0-9]+$/.test(extension))
    throw new BadRequestException('Invalid file extension.');
}

function assertPathSegment(value: string, name: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(value))
    throw new BadRequestException(`Invalid ${name}.`);
}
