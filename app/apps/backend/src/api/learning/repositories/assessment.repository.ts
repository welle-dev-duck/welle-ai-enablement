import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, asc, lt, gt, count } from 'drizzle-orm';
import type { AppDatabase } from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { assessmentAttempt as attempt } from '../models/assessment.schema.js';
@Injectable()
export class AssessmentRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}
  async save(data: typeof attempt.$inferInsert) {
    const [row] = await repositoryQuery(
      this.db
        .insert(attempt)
        .values(data)
        .onConflictDoNothing({ target: [attempt.learnerId, attempt.requestId] })
        .returning(),
    );
    return row ?? this.retry(data.learnerId, data.requestId);
  }
  async retry(learner: string, key: string) {
    const [row] = await repositoryQuery(
      this.db
        .select()
        .from(attempt)
        .where(and(eq(attempt.learnerId, learner), eq(attempt.requestId, key))),
    );
    return row;
  }
  async history(
    learner: string,
    course: string,
    task: string,
    query: CursorPaginationRequestDto,
  ) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const scope = and(
      eq(attempt.learnerId, learner),
      eq(attempt.courseId, course),
      eq(attempt.assessmentId, task),
    );
    const rows = await repositoryQuery(
      this.db
        .select()
        .from(attempt)
        .where(
          and(
            scope,
            anchor ? (backwards ? gt : lt)(attempt.id, anchor) : undefined,
          ),
        )
        .orderBy((backwards ? asc : desc)(attempt.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ value: count() }).from(attempt).where(scope),
    );
    return this.pagination.createResponse(rows, window, total.value);
  }
}
