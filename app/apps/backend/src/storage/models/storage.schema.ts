import {
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { StoragePurpose } from '../types/storage-purpose.types.js';

export const storageUploadIntent = pgTable(
  'storage_upload_intent',
  {
    id: text('id').notNull().unique(),
    key: text('key').primaryKey(),
    purpose: text('purpose').$type<StoragePurpose>().notNull(),
    ownerId: text('owner_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    expiresAt: timestamp('expires_at').notNull(),
  },
  (table) => [
    uniqueIndex('storage_upload_intent_key_idx').on(table.key),
    index('storage_upload_intent_purpose_owner_idx').on(
      table.purpose,
      table.ownerId,
    ),
    index('storage_upload_intent_expires_at_idx').on(table.expiresAt),
  ],
);
