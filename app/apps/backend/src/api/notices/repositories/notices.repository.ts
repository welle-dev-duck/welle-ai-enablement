import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { randomUUIDv7 } from 'node:crypto';
import {
  and,
  eq,
  asc,
  desc,
  gt,
  lt,
  count,
  isNull,
  inArray,
} from 'drizzle-orm';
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
    input: Omit<typeof notice.$inferInsert, 'id' | 'createdAt' | 'readAt'>,
  ) {
    const rows = await tx
      .insert(notice)
      .values({ id: randomUUIDv7(), ...input })
      .onConflictDoNothing({ target: [notice.recipient, notice.outcome] })
      .returning({ id: notice.id });
    return rows.length === 1;
  }

  async hasUnread(recipient: string) {
    const rows = await repositoryQuery(
      this.db
        .select({ id: notice.id })
        .from(notice)
        .where(and(eq(notice.recipient, recipient), isNull(notice.readAt)))
        .limit(1),
    );
    return rows.length > 0;
  }

  async markRead(recipient: string, ids: string[]) {
    await repositoryQuery(
      this.db
        .update(notice)
        .set({ readAt: new Date() })
        .where(
          and(
            eq(notice.recipient, recipient),
            isNull(notice.readAt),
            inArray(notice.id, ids),
          ),
        ),
    );
  }

  async inbox(recipient: string, query: CursorPaginationRequestDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const own = eq(notice.recipient, recipient);
    const { id, subject, detail, href, createdAt } = notice;
    const rows = await repositoryQuery(
      this.db
        .select({
          id,
          subject,
          detail,
          href,
          createdAt,
          unread: isNull(notice.readAt),
        })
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
