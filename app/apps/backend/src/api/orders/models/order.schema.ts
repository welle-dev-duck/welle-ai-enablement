import {
  pgTable,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { organization, user } from '../../../auth/models/auth.schema.js';
import type { CourseSlug } from '../../catalog/types/course.types.js';

export const courseOrder = pgTable(
  'course_order',
  {
    id: text('id').primaryKey(),
    buyerId: text('buyer_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    requestId: text('request_id').notNull(),
    teamId: text('team_id').references(() => organization.id, {
      onDelete: 'set null',
    }),
    course: text('course').$type<CourseSlug>().notNull(),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
    currency: text('currency').notNull().default('HUF'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex('course_order_retry').on(t.buyerId, t.requestId)],
);
