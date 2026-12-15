import {
  pgTable,
  text,
  integer,
  index,
  boolean,
  uniqueIndex,
  timestamp,
} from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
import {
  catalogCourse,
  catalogRevision,
} from '../../catalog/models/catalog.schema.js';
export const assessmentAttempt = pgTable(
  'assessment_attempt',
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
    assessmentId: text('assessment_id').notNull(),
    requestId: text('request_id').notNull(),
    answers: integer('answers').array().notNull(),
    score: integer('score').notNull(),
    passed: boolean('passed'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('assessment_history').on(
      t.learnerId,
      t.courseId,
      t.assessmentId,
      t.id,
    ),
    uniqueIndex('assessment_retry').on(t.learnerId, t.requestId),
  ],
);
