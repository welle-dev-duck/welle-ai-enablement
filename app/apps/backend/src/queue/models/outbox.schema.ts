import { sql } from 'drizzle-orm';
import { index, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import { QueueName } from '../types/queue-routing.types.js';

export const workOutbox = pgTable(
  'work_outbox',
  {
    id: text('id').primaryKey(),
    kind: text('kind').notNull(),
    queueName: text('queue_name')
      .$type<QueueName>()
      .notNull()
      .default(QueueName.LEGACY),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    leasedUntil: timestamp('leased_until', { withTimezone: true }),
    processedAt: timestamp('processed_at', { withTimezone: true }),
    failedAt: timestamp('failed_at', { withTimezone: true }),
    recoveredAt: timestamp('recovered_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('work_outbox_due_idx')
      .on(t.queueName, sql`coalesce(${t.leasedUntil}, ${t.createdAt})`, t.id)
      .where(sql`${t.processedAt} is null and ${t.failedAt} is null`),
    index('work_outbox_terminal_idx')
      .on(sql`coalesce(${t.failedAt}, ${t.processedAt})`, t.id)
      .where(sql`${t.failedAt} is not null or ${t.processedAt} is not null`),
  ],
);
