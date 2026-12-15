import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, isNotNull } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { courseCompletion as completion } from '../models/completion.schema.js';
import { assessmentAttempt as test } from '../models/assessment.schema.js';
import { practiceAttempt as exercise } from '../models/practice.schema.js';
import { lessonProgress as lesson } from '../models/progress.schema.js';
@Injectable()
export class CompletionRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}
  async quizAnswers(
    learner: string,
    course: string,
    version: number,
    id: string,
  ) {
    return repositoryQuery(
      this.db
        .select({ answers: test.answers })
        .from(test)
        .where(
          and(
            eq(test.learnerId, learner),
            eq(test.courseId, course),
            eq(test.version, version),
            eq(test.assessmentId, id),
          ),
        ),
    );
  }
  async successes(learner: string, course: string, version: number) {
    const rows = await repositoryQuery(
      this.db
        .select({ id: lesson.lessonId })
        .from(lesson)
        .where(
          and(
            eq(lesson.learnerId, learner),
            eq(lesson.courseId, course),
            isNotNull(lesson.completedAt),
          ),
        )
        .union(
          this.db
            .select({ id: test.assessmentId })
            .from(test)
            .where(
              and(
                eq(test.learnerId, learner),
                eq(test.courseId, course),
                eq(test.version, version),
                eq(test.passed, true),
              ),
            ),
        )
        .union(
          this.db
            .select({ id: exercise.practiceId })
            .from(exercise)
            .where(
              and(
                eq(exercise.learnerId, learner),
                eq(exercise.courseId, course),
                eq(exercise.version, version),
                eq(exercise.passed, true),
              ),
            ),
        ),
    );
    return new Set(rows.map((r) => r.id));
  }
  async latest(learner: string, course: string) {
    const [row] = await repositoryQuery(
      this.db
        .select()
        .from(completion)
        .where(
          and(
            eq(completion.learnerId, learner),
            eq(completion.courseId, course),
          ),
        )
        .orderBy(desc(completion.version))
        .limit(1),
    );
    return row;
  }
  async record(tx: AppTransaction, data: typeof completion.$inferInsert) {
    const [row] = await repositoryQuery(
      tx
        .insert(completion)
        .values(data)
        .onConflictDoNothing({
          target: [
            completion.learnerId,
            completion.courseId,
            completion.version,
          ],
        })
        .returning({ id: completion.id }),
    );
    return row;
  }
}
