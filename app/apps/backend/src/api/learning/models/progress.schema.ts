import {
  pgTable,
  text,
  integer,
  real,
  timestamp,
  primaryKey,
  check,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { user } from '../../../auth/models/auth.schema.js';
import {
  catalogCourse,
  catalogRevision,
} from '../../catalog/models/catalog.schema.js';

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    learnerId: text('learner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    courseId: text('course_id')
      .notNull()
      .references(() => catalogCourse.id),
    lessonId: text('lesson_id').notNull(),
    firstVersion: integer('first_version')
      .notNull()
      .references(() => catalogRevision.version),
    voice: text('voice'),
    rate: real('rate'),
    offset: integer('offset_ms'),
    position: integer('position').notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
  },
  (t) => [
    primaryKey({ columns: [t.learnerId, t.courseId, t.lessonId] }),
    check('lesson_position_valid', sql`${t.position} >= 0`),
  ],
);
