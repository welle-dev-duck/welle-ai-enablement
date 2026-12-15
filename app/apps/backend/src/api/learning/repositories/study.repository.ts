import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, count, desc, eq, gt, lt } from 'drizzle-orm';
import type { AppDatabase } from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { studyEntry as entry } from '../models/study.schema.js';
import type { StudyScope } from '../types/study.types.js';
import type { WriteStudyDto } from '../dtos/study.request.dto.js';
const fields = {
  id: entry.id,
  text: entry.text,
  kind: entry.kind,
  position: entry.position,
};
function within(s: StudyScope, id?: string) {
  return and(
    eq(entry.learnerId, s.learnerId),
    eq(entry.courseId, s.courseId),
    eq(entry.lessonId, s.lessonId),
    id ? eq(entry.id, id) : undefined,
  );
}
@Injectable()
export class StudyRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}
  async list(scope: StudyScope, query: CursorPaginationRequestDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const rows = await repositoryQuery(
      this.db
        .select(fields)
        .from(entry)
        .where(
          and(
            within(scope),
            anchor ? (backwards ? gt : lt)(entry.id, anchor) : undefined,
          ),
        )
        .orderBy((backwards ? asc : desc)(entry.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ value: count() }).from(entry).where(within(scope)),
    );
    return this.pagination.createResponse(rows, window, total.value);
  }
  read(scope: StudyScope, id: string) {
    return repositoryQuery(
      this.db.select(fields).from(entry).where(within(scope, id)),
    );
  }
  create(scope: StudyScope, id: string, data: WriteStudyDto) {
    return repositoryQuery(
      this.db
        .insert(entry)
        .values({
          ...scope,
          id,
          kind: data.kind,
          position: data.position,
          text: data.text,
        })
        .returning(fields),
    );
  }
  update(scope: StudyScope, id: string, data: WriteStudyDto) {
    return repositoryQuery(
      this.db
        .update(entry)
        .set(data)
        .where(within(scope, id))
        .returning(fields),
    );
  }
  delete(scope: StudyScope, id: string) {
    return repositoryQuery(
      this.db
        .delete(entry)
        .where(within(scope, id))
        .returning({ id: entry.id }),
    );
  }
}
