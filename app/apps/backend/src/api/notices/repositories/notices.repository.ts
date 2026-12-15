import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { randomUUIDv7 } from 'node:crypto';
import { and, eq, asc, desc, gt, lt, count } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { courseNotice as notice } from '../models/notice.schema.js';
@Injectable()
export class NoticesRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}
  async insert(
    tx: AppTransaction,
    input: Omit<typeof notice.$inferInsert, 'id' | 'createdAt'>,
  ) {
    const rows = await tx
      .insert(notice)
      .values({ id: randomUUIDv7(), ...input })
      .onConflictDoNothing({ target: [notice.recipient, notice.outcome] })
      .returning({ id: notice.id });
    return rows.length === 1;
  }
  async inbox(recipient: string, query: CursorPaginationRequestDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const own = eq(notice.recipient, recipient);
    const { id, subject, detail, href, createdAt } = notice;
    const rows = await repositoryQuery(
      this.db
        .select({ id, subject, detail, href, createdAt })
        .from(notice)
        .where(and(own, anchor ? (backwards ? gt : lt)(id, anchor) : undefined))
        .orderBy((backwards ? asc : desc)(id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ n: count() }).from(notice).where(own),
    );
    return this.pagination.createResponse(rows, window, total.n);
  }
}
