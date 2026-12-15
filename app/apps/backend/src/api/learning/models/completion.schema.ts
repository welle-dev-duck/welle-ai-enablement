import {
  pgTable,
  customType,
  text,
  integer,
  uniqueIndex,
  timestamp,
} from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
import {
  catalogCourse,
  catalogRevision,
} from '../../catalog/models/catalog.schema.js';
export const courseCompletion = pgTable(
  'course_completion',
  {
    id: text('id').primaryKey(),
    learnerId: text('learner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    courseId: text('course_id')
      .notNull()
      .references(() => catalogCourse.id),
    version: integer('version')
      .notNull()
      .references(() => catalogRevision.version),
    learnerName: text('learner_name').notNull(),
    courseTitle: text('course_title').notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('completion_per_version').on(
      t.learnerId,
      t.courseId,
      t.version,
    ),
  ],
);

export const courseCertificate = pgTable('course_certificate', {
  completionId: text('completion_id')
    .primaryKey()
    .references(() => courseCompletion.id, { onDelete: 'cascade' }),
  pdf: customType<{ data: Buffer; driverData: Buffer }>({
    dataType: () => 'bytea',
  })('pdf').notNull(),
});
