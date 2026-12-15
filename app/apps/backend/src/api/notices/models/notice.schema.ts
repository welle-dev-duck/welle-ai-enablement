import { isNull } from 'drizzle-orm';
import {
  text,
  uuid,
  timestamp,
  pgTable,
  unique,
  index,
} from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
export const courseNotice = pgTable(
  'course_notice',
  {
    id: uuid('id').primaryKey(),
    recipient: text('recipient')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    outcome: text('outcome').notNull(),
    subject: text('subject').notNull(),
    detail: text('detail').notNull(),
    href: text('href').notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique().on(t.recipient, t.outcome),
    index('course_notice_unread').on(t.recipient).where(isNull(t.readAt)),
    index('course_notice_inbox').on(t.recipient, t.id),
  ],
);
