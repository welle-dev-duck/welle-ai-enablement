import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, inArray } from 'drizzle-orm';
import type { AppDatabase } from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { practiceAttempt as attempt } from '../models/practice.schema.js';
const fields = {
  id: attempt.id,
  choice: attempt.choice,
  answer: attempt.answer,
  solution: attempt.solution,
  tests: attempt.tests,
  passed: attempt.passed,
};
@Injectable()
export class PracticeRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}
  async save(data: typeof attempt.$inferInsert) {
    const [row] = await repositoryQuery(
      this.db.insert(attempt).values(data).returning(fields),
    );
    return row;
  }
  async read(learner: string, course: string, task: string, id: string) {
    const [row] = await repositoryQuery(
      this.db
        .select(fields)
        .from(attempt)
        .where(
          and(
            eq(attempt.learnerId, learner),
            eq(attempt.courseId, course),
            eq(attempt.practiceId, task),
            eq(attempt.id, id),
          ),
        ),
    );
    return row;
  }
  async latest(
    learner: string,
    course: string,
    tasks: string[],
    version: number,
  ) {
    if (!tasks.length)
      return new Map<
        string,
        Pick<typeof attempt.$inferSelect, keyof typeof fields>
      >();
    const rows = await repositoryQuery(
      this.db
        .selectDistinctOn([attempt.practiceId], {
          practiceId: attempt.practiceId,
          ...fields,
        })
        .from(attempt)
        .where(
          and(
            eq(attempt.learnerId, learner),
            eq(attempt.courseId, course),
            eq(attempt.version, version),
            inArray(attempt.practiceId, tasks),
          ),
        )
        .orderBy(attempt.practiceId, desc(attempt.id)),
    );
    return new Map(
      rows.map(({ practiceId, ...result }) => [practiceId, result]),
    );
  }
}
