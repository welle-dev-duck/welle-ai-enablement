import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, asc, lt, gt, count, isNotNull } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import type { CertificateQueryDto } from '../dtos/certificate.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import {
  courseCompletion as credential,
  courseCertificate as file,
} from '../models/completion.schema.js';
const fields = {
  name: credential.learnerName,
  course: credential.courseTitle,
  completedAt: credential.completedAt,
};
@Injectable()
export class CertificateRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}
  async store(tx: AppTransaction, completionId: string, pdf: Buffer) {
    const saved = await tx
      .insert(file)
      .values({ completionId, pdf })
      .onConflictDoNothing()
      .returning({ id: file.completionId });
    return saved.length === 1;
  }
  async namePending(learner: string, name: string) {
    await repositoryQuery(
      this.db
        .update(credential)
        .set({ learnerName: name })
        .where(
          and(
            eq(credential.learnerId, learner),
            eq(credential.learnerName, ''),
          ),
        ),
    );
  }
  async verify(id: string) {
    const [row] = await repositoryQuery(
      this.db
        .select(fields)
        .from(credential)
        .innerJoin(file, eq(file.completionId, credential.id))
        .where(eq(credential.id, id)),
    );
    return row;
  }
  async privateCopy(id: string, learner: string) {
    const [row] = await repositoryQuery(
      this.db
        .select({
          ...fields,
          id: credential.id,
          version: credential.version,
          pdf: file.pdf,
        })
        .from(credential)
        .leftJoin(file, eq(file.completionId, credential.id))
        .where(and(eq(credential.id, id), eq(credential.learnerId, learner))),
    );
    return row;
  }
  async list(learner: string, query: CertificateQueryDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const scope = and(
      eq(credential.learnerId, learner),
      query.credential ? eq(credential.id, query.credential) : undefined,
    );
    const rows = await repositoryQuery(
      this.db
        .select({
          ...fields,
          id: credential.id,
          version: credential.version,
          ready: isNotNull(file.completionId),
        })
        .from(credential)
        .leftJoin(file, eq(file.completionId, credential.id))
        .where(
          and(
            scope,
            anchor ? (backwards ? gt : lt)(credential.id, anchor) : undefined,
          ),
        )
        .orderBy((backwards ? asc : desc)(credential.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ value: count() }).from(credential).where(scope),
    );
    return this.pagination.createResponse(rows, window, total.value);
  }
}
