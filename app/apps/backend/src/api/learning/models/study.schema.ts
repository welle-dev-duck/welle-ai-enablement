import { pgTable, text, integer, index } from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
import { catalogCourse } from '../../catalog/models/catalog.schema.js';
import { studyKinds } from '../types/study.types.js';

export const studyEntry = pgTable(
  'study_entry',
  {
    id: text('id').primaryKey(),
    learnerId: text('learner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    courseId: text('course_id')
      .notNull()
      .references(() => catalogCourse.id),
    lessonId: text('lesson_id').notNull(),
    position: integer('position').notNull(),
    kind: text('kind', { enum: studyKinds }).notNull(),
    text: text('text').notNull(),
  },
  (t) => [
    index('study_by_lesson').on(t.learnerId, t.courseId, t.lessonId, t.id),
  ],
);
