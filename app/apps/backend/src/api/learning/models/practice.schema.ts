import {
  pgTable,
  text,
  integer,
  index,
  boolean,
  jsonb,
} from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
import {
  catalogCourse,
  catalogRevision,
} from '../../catalog/models/catalog.schema.js';
import type { CheckResult } from '../types/practice.types.js';

export const practiceAttempt = pgTable(
  'practice_attempt',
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
    practiceId: text('practice_id').notNull(),
    choice: integer('choice').notNull(),
    answer: text('answer').notNull(),
    solution: text('solution').notNull(),
    tests: jsonb('tests').$type<CheckResult[]>().notNull(),
    passed: boolean('passed').notNull(),
  },
  (t) => [
    index('practice_history').on(t.learnerId, t.courseId, t.practiceId, t.id),
  ],
);
