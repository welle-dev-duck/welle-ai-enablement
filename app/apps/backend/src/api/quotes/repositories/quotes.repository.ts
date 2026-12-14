import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { listFilter } from '../../../common/utils/list-filter.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { cursorQuery } from '../../../database/utils/cursor-query.js';
import { Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, ilike, inArray, isNull, or, sql } from 'drizzle-orm';
import * as schema from '../models/quote.schema.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { PROJECT_READS } from '../../projects/projects.tokens.js';
import type { ProjectReads } from '../../projects/interfaces/project-reads.interface.js';
import type { QuoteQueryDto } from '../dtos/quote.request.dto.js';
import type { QuoteDocument } from '../types/presentation.types.js';
import { QuoteStatus } from '../types/quote.types.js';
import type {
  QuoteRecord,
  QuoteInsert,
  QuoteChanges,
} from '../types/quote-record.types.js';
import { RepositoryNotFoundError } from '../../../common/errors/repository.error.js';
@Injectable()
export class QuotesRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
    @Inject(PROJECT_READS) private readonly projectReads: ProjectReads,
  ) {}

  async document(organizationId: string, id: string): Promise<QuoteDocument> {
    const row = await repositoryQuery(
      this.db.query.quote.findFirst({
        where: and(
          eq(schema.quote.organizationId, organizationId),
          eq(schema.quote.id, id),
        ),
        columns: {
          id: true,
          title: true,
          language: true,
          site: true,
          recipient: true,
          validUntil: true,
          lines: true,
        },
      }),
    );
    if (!row) throw new RepositoryNotFoundError();
    return {
      ...row,
      lines: row.lines.map(
        ({
          description,
          specification,
          quantity,
          unit,
          unitPrice,
          vatRate,
        }) => ({
          description,
          specification,
          quantity,
          unit,
          unitPrice,
          vatRate,
        }),
      ),
    };
  }

  async list(organizationId: string, input: QuoteQueryDto) {
    const window = this.pagination.window(input);
    const cursor = cursorQuery(schema.quote.id, window);
    const where = and(
      eq(schema.quote.organizationId, organizationId),
      listFilter(input.where, {
        title: { column: schema.quote.title },
        status: {
          column: schema.quote.status,
          values: Object.values(QuoteStatus),
        },
      }),
      input.stage ? eq(schema.quote.status, input.stage) : undefined,
      input.status === 'all'
        ? undefined
        : input.status === 'archived'
          ? this.projectReads.matchesArchive(
              organizationId,
              schema.quote.projectId,
              true,
            )
          : this.activeProjects(organizationId),
      input.projectId ? eq(schema.quote.projectId, input.projectId) : undefined,
      input.customerId
        ? eq(schema.quote.customerId, input.customerId)
        : undefined,
      input.search
        ? or(
            ilike(schema.quote.title, `%${input.search}%`),
            ilike(schema.quote.description, `%${input.search}%`),
          )
        : undefined,
    );
    const [data, [total]] = await Promise.all([
      repositoryQuery(
        this.db
          .select()
          .from(schema.quote)
          .where(and(where, cursor.predicate))
          .orderBy(cursor.order)
          .limit(window.limit + 1),
      ),
      repositoryQuery(
        this.db.select({ value: count() }).from(schema.quote).where(where),
      ),
    ]);

    return this.pagination.createResponse(data, window, total.value);
  }

  dashboardCounts(organizationId: string, since: Date) {
    const month = sql<string | null>`case
      when ${schema.quote.createdAt} >= ${since.toISOString()}::timestamptz
      then to_char(${schema.quote.createdAt} at time zone 'UTC', 'YYYY-MM')
    end`.as('month');
    return repositoryQuery(
      this.db
        .select({ status: schema.quote.status, month, count: count() })
        .from(schema.quote)
        .where(
          and(
            eq(schema.quote.organizationId, organizationId),
            this.activeProjects(organizationId),
          ),
        )
        .groupBy(schema.quote.status, month),
    );
  }

  private activeProjects(organizationId: string) {
    return or(
      isNull(schema.quote.projectId),
      this.projectReads.matchesArchive(
        organizationId,
        schema.quote.projectId,
        false,
      ),
    );
  }

  async publicationCounts(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ) {
    const links = await repositoryQuery(
      tx
        .select({ quoteId: schema.publication.quoteId, value: count() })
        .from(schema.publication)
        .where(
          and(
            eq(schema.publication.organizationId, organizationId),
            inArray(schema.publication.quoteId, ids),
          ),
        )
        .groupBy(schema.publication.quoteId),
    );

    return links;
  }

  async remove(tx: AppTransaction, organizationId: string, ids: string[]) {
    await repositoryQuery(
      tx
        .delete(schema.quote)
        .where(
          and(
            eq(schema.quote.organizationId, organizationId),
            inArray(schema.quote.id, ids),
          ),
        ),
    );
  }

  find(organizationId: string, id: string, tx?: AppTransaction) {
    return repositoryQuery(
      (tx ?? this.db).query.quote.findFirst({
        where: this.scope(organizationId, id),
      }),
    );
  }

  async require(organizationId: string, id: string, tx?: AppTransaction) {
    const row = await this.find(organizationId, id, tx);
    if (!row) throw new RepositoryNotFoundError();
    return row;
  }

  async exists(organizationId: string, id: string) {
    return Boolean(
      await repositoryQuery(
        this.db.query.quote.findFirst({
          where: this.scope(organizationId, id),
          columns: { id: true },
        }),
      ),
    );
  }

  async lock(
    tx: AppTransaction,
    organizationId: string,
    id: string,
  ): Promise<QuoteRecord | undefined> {
    const rows = await repositoryQuery(
      tx
        .select()
        .from(schema.quote)
        .where(this.scope(organizationId, id))
        .for('update'),
    );
    return rows.at(0);
  }

  versions(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
    lock = false,
  ) {
    const rows = tx
      .select({
        id: schema.quote.id,
        version: schema.quote.version,
        projectId: schema.quote.projectId,
      })
      .from(schema.quote)
      .where(
        and(
          eq(schema.quote.organizationId, organizationId),
          inArray(schema.quote.id, ids),
        ),
      );
    return repositoryQuery(
      lock ? rows.orderBy(schema.quote.id).for('update') : rows,
    );
  }

  async insert(tx: AppTransaction, values: QuoteInsert) {
    const [row] = await repositoryQuery(
      tx.insert(schema.quote).values(values).returning(),
    );
    return row;
  }

  async update(
    tx: AppTransaction,
    organizationId: string,
    id: string,
    changes: QuoteChanges,
  ) {
    const [row] = await repositoryQuery(
      tx
        .update(schema.quote)
        .set(changes)
        .where(this.scope(organizationId, id))
        .returning(),
    );
    return row;
  }

  private scope(organizationId: string, id: string) {
    return and(
      eq(schema.quote.organizationId, organizationId),
      eq(schema.quote.id, id),
    );
  }
}
