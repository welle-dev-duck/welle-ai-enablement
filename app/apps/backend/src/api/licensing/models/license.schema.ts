import { sql } from 'drizzle-orm';
import { check } from 'drizzle-orm/pg-core';
import {
  pgTable,
  text,
  integer,
  timestamp,
  uniqueIndex,
  boolean,
} from 'drizzle-orm/pg-core';
import { user, organization } from '../../../auth/models/auth.schema.js';
import { catalogCourse } from '../../catalog/models/catalog.schema.js';
import { courseOrder } from '../../orders/models/order.schema.js';

export const courseBatch = pgTable('course_batch', {
  orderId: text('order_id')
    .primaryKey()
    .references(() => courseOrder.id),
  teamId: text('team_id').references(() => organization.id, {
    onDelete: 'set null',
  }),
  course: text('course')
    .notNull()
    .references(() => catalogCourse.id),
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
    course: text('course')
      .notNull()
      .references(() => catalogCourse.id),
    grantedBy: text('granted_by'),
    grantReason: text('grant_reason'),
    orderId: text('order_id').references(() => courseOrder.id),
    claimedAt: timestamp('claimed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check(
      'license_origin',
      sql`(${t.orderId} is not null and ${t.grantedBy} is null and ${t.grantReason} is null) or (${t.orderId} is null and ${t.grantedBy} is not null and ${t.grantReason} is not null and length(trim(${t.grantReason}))>0)`,
    ),
    uniqueIndex('course_license_once').on(t.learnerId, t.course),
  ],
);
