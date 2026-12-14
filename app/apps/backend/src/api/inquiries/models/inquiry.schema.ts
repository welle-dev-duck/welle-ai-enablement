import { pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import type { InquiryPage } from '../types/inquiry.types.js';

export const inquiry = pgTable('inquiry', {
  id: text('id').primaryKey(),
  page: text('page').$type<InquiryPage>().notNull(),
  program: text('program').notNull(),
  email: text('email').notNull(),
  task: text('task').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});
