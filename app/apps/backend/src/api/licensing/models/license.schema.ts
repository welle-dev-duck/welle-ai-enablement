import {
  pgTable,
  text,
  integer,
  timestamp,
  uniqueIndex,
  boolean,
} from 'drizzle-orm/pg-core';
import { user, organization } from '../../../auth/models/auth.schema.js';
import type { CourseSlug } from '../../catalog/types/course.types.js';
import { courseOrder } from '../../orders/models/order.schema.js';

export const courseBatch = pgTable('course_batch', {
  orderId: text('order_id')
    .primaryKey()
    .references(() => courseOrder.id),
  teamId: text('team_id').references(() => organization.id, {
    onDelete: 'set null',
  }),
  course: text('course').$type<CourseSlug>().notNull(),
  quantity: integer('quantity').notNull(),
  link: text('link').notNull().unique(),
  disabled: boolean('disabled').notNull().default(false),
});
export const courseLicense = pgTable(
  'course_license',
  {
    id: text('id').primaryKey(),
    learnerId: text('learner_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    course: text('course').$type<CourseSlug>().notNull(),
    orderId: text('order_id')
      .notNull()
      .references(() => courseOrder.id),
    claimedAt: timestamp('claimed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex('course_license_once').on(t.learnerId, t.course)],
);
