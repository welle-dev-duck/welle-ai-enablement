import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, sql } from 'drizzle-orm';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import type { AppDatabase } from '../../../database/types/database.types.js';
import type { MemberActivityRow } from '../types/member-activity.types.js';
import type { SQL } from 'drizzle-orm';
@Injectable()
export class MemberActivityRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}

  async list(access: SQL, work: SQL | undefined, input: ListWorkspaceDto) {
    const window = this.pagination.window(input);
    const { anchor, backwards, limit } = window;
    const events = work ? sql`${access} union all ${work}` : access;
    const search = input.search ? '%' + input.search + '%' : undefined;
    const filter = search
      ? sql`(events.action ilike ${search} or events.target ilike ${search})`
      : undefined;
    const boundary = anchor
      ? backwards
        ? sql`events.id > ${anchor}`
        : sql`events.id < ${anchor}`
      : undefined;
    const match = and(filter, boundary);
    const order = backwards ? sql`asc` : sql`desc`;
    const [result, total] = await Promise.all([
      repositoryQuery(
        this.db.execute<MemberActivityRow>(sql`
        select * from (${events}) events ${match ? sql`where ${match}` : sql.empty()}
        order by events.id ${order}
        limit ${limit + 1}
      `),
      ),
      repositoryQuery(
        this.db.execute<{ total: string }>(
          sql`select count(*) as total from (${events}) events ${filter ? sql`where ${filter}` : sql.empty()}`,
        ),
      ),
    ]);

    return this.pagination.createResponse(
      result.rows,
      window,
      Number(total.rows[0].total),
    );
  }
}
