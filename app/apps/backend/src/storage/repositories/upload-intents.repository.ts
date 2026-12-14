import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, gt, lt } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type {
  AppDatabase,
  AppTransaction,
} from '../../database/types/database.types.js';
import { repositoryQuery } from '../../database/utils/repository-query.js';
import { storageUploadIntent } from '../models/storage.schema.js';
import {
  StorageLifecycle,
  type ClaimedUpload,
  type ClaimUploadInput,
  type UploadIntentInsert,
} from '../types/storage.types.js';

@Injectable()
export class UploadIntentsRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  insert(values: UploadIntentInsert, tx?: AppTransaction) {
    return repositoryQuery(
      (tx ?? this.db).insert(storageUploadIntent).values(values),
    );
  }

  async find(
    input: Pick<ClaimUploadInput, 'uploadIntentId' | 'ownerId' | 'purpose'>,
  ) {
    const [row] = await repositoryQuery(
      this.db
        .select()
        .from(storageUploadIntent)
        .where(this.uploadScope(input))
        .limit(1),
    );
    return row;
  }

  async stagedKey(
    input: Pick<ClaimUploadInput, 'uploadIntentId' | 'ownerId' | 'purpose'>,
  ) {
    const [row] = await repositoryQuery(
      this.db
        .select({ key: storageUploadIntent.key })
        .from(storageUploadIntent)
        .where(
          and(
            this.uploadScope(input),
            gt(storageUploadIntent.expiresAt, new Date()),
          ),
        )
        .limit(1),
    );
    return row?.key;
  }

  claimAndScheduleCleanup(input: UploadIntentInsert) {
    return repositoryQuery(
      this.db.transaction(async (tx) => {
        const [claimed] = await tx
          .delete(storageUploadIntent)
          .where(
            and(
              this.uploadScope({
                uploadIntentId: input.id,
                ownerId: input.ownerId,
                purpose: input.purpose,
              }),
              gt(storageUploadIntent.expiresAt, new Date()),
            ),
          )
          .returning({ id: storageUploadIntent.id });
        if (!claimed) return false;
        // The signed PUT can be replayed until the original lease expires.
        await tx
          .insert(storageUploadIntent)
          .values({ ...input, id: randomUUIDv7() });
        return true;
      }),
    );
  }

  async consumeAttachment(
    tx: AppTransaction,
    upload: Pick<ClaimedUpload, 'cleanupIntentId' | 'key'>,
  ) {
    const [attached] = await repositoryQuery(
      tx
        .delete(storageUploadIntent)
        .where(
          and(
            eq(storageUploadIntent.id, upload.cleanupIntentId),
            eq(storageUploadIntent.key, upload.key),
            gt(storageUploadIntent.expiresAt, new Date()),
          ),
        )
        .returning({ id: storageUploadIntent.id }),
    );
    return Boolean(attached);
  }

  expired() {
    return repositoryQuery(
      this.db
        .select({ id: storageUploadIntent.id })
        .from(storageUploadIntent)
        .where(lt(storageUploadIntent.expiresAt, new Date()))
        .limit(StorageLifecycle.CLEANUP_BATCH_SIZE),
    );
  }

  async lockExpired(tx: AppTransaction, id: string) {
    const [row] = await repositoryQuery(
      tx
        .select()
        .from(storageUploadIntent)
        .where(
          and(
            eq(storageUploadIntent.id, id),
            lt(storageUploadIntent.expiresAt, new Date()),
          ),
        )
        .for('update', { skipLocked: true }),
    );
    return row;
  }

  remove(id: string, tx?: AppTransaction) {
    return repositoryQuery(
      (tx ?? this.db)
        .delete(storageUploadIntent)
        .where(eq(storageUploadIntent.id, id)),
    );
  }

  private uploadScope(
    input: Pick<ClaimUploadInput, 'uploadIntentId' | 'ownerId' | 'purpose'>,
  ) {
    return and(
      eq(storageUploadIntent.id, input.uploadIntentId),
      eq(storageUploadIntent.purpose, input.purpose),
      eq(storageUploadIntent.ownerId, input.ownerId),
    );
  }
}
