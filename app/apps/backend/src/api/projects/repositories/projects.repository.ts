import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  count,
  eq,
  getTableColumns,
  ilike,
  inArray,
  or,
  sql,
  type SQLWrapper,
} from 'drizzle-orm';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { cursorQuery } from '../../../database/utils/cursor-query.js';
import { randomUUIDv7 } from 'node:crypto';
import { listFilter } from '../../../common/utils/list-filter.js';
import * as schema from '../models/project.schema.js';
import { estimatingWork } from '../models/project-work.schema.js';
import { CUSTOMER_READS } from '../../customers/customers.tokens.js';
import type { CustomerReads } from '../../customers/interfaces/customer-reads.interface.js';
import { QUOTE_PROJECT_READS } from '../../quotes/quotes.tokens.js';
import type { QuoteProjectReads } from '../../quotes/interfaces/quote-project-reads.interface.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import type { ProjectQueryDto } from '../dtos/project.request.dto.js';
import type { ProjectReads } from '../interfaces/project-reads.interface.js';
import type { ProjectRecord } from '../types/project-record.types.js';
import { RepositoryNotFoundError } from '../../../common/errors/repository.error.js';

@Injectable()
export class ProjectsRepository implements ProjectReads {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
    @Inject(CUSTOMER_READS) private readonly customers: CustomerReads,
    @Inject(QUOTE_PROJECT_READS) private readonly quotes: QuoteProjectReads,
  ) {}

  async lock(transaction: AppTransaction, organizationId: string, id: string) {
    const [row] = await repositoryQuery(
      transaction
        .select()
        .from(schema.project)
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            eq(schema.project.id, id),
          ),
        )
        .for('update'),
    );
    if (!row) throw new RepositoryNotFoundError();
    return row;
  }

  async lockMany(tx: AppTransaction, organizationId: string, ids: string[]) {
    if (!ids.length) return [];
    return repositoryQuery(
      tx
        .select()
        .from(schema.project)
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            inArray(schema.project.id, ids),
          ),
        )
        .orderBy(schema.project.id)
        .for('update'),
    );
  }

  async insert(
    tx: AppTransaction,
    organizationId: string,
    name: string,
    site: string,
  ) {
    const [row] = await repositoryQuery(
      tx
        .insert(schema.project)
        .values({ id: randomUUIDv7(), organizationId, name, site })
        .returning(),
    );
    return row;
  }

  async addParticipant(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
    customerId: string,
  ) {
    const links = await repositoryQuery(
      tx
        .insert(schema.projectCustomer)
        .values({ organizationId, projectId, customerId })
        .onConflictDoNothing()
        .returning({ customerId: schema.projectCustomer.customerId }),
    );
    return links.length > 0;
  }

  async revise(tx: AppTransaction, organizationId: string, ids: string[]) {
    if (!ids.length) return;
    await repositoryQuery(
      tx
        .update(schema.project)
        .set({ version: sql`${schema.project.version} + 1` })
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            inArray(schema.project.id, ids),
          ),
        ),
    );
  }

  async list(organizationId: string, input: ProjectQueryDto) {
    const window = this.pagination.window(input);
    const cursor = cursorQuery(schema.project.id, window);
    const where = and(
      eq(schema.project.organizationId, organizationId),
      listFilter(input.where, {
        name: { column: schema.project.name },
        site: { column: schema.project.site },
        archived: { column: schema.project.archived, boolean: true },
      }),
      input.customerId
        ? sql`exists (select 1 from ${schema.projectCustomer} where ${schema.projectCustomer.organizationId}=${organizationId} and ${schema.projectCustomer.projectId}=${schema.project.id} and ${schema.projectCustomer.customerId}=${input.customerId})`
        : undefined,
      input.status === 'all'
        ? undefined
        : eq(schema.project.archived, input.status === 'archived'),
      input.search
        ? or(
            ilike(schema.project.name, `%${input.search}%`),
            sql`${schema.project.name} %> ${input.search}`,
            ilike(schema.project.site, `%${input.search}%`),
            sql`exists (select 1 from ${schema.projectCustomer}
              where ${schema.projectCustomer.projectId}=${schema.project.id}
              and ${schema.projectCustomer.organizationId}=${organizationId}
              and ${schema.projectCustomer.customerId} in (${this.customers.matchingNames(organizationId, input.search)}))`,
          )
        : undefined,
    );
    const [rows, [total]] = await Promise.all([
      repositoryQuery(
        this.db
          .select({
            ...getTableColumns(schema.project),
            customerIds: sql<string[]>`array(
              select ${schema.projectCustomer.customerId}
              from ${schema.projectCustomer}
              where ${schema.projectCustomer.organizationId} = ${organizationId}
                and ${schema.projectCustomer.projectId} = ${schema.project.id}
            )`,
          })
          .from(schema.project)
          .where(and(where, cursor.predicate))
          .orderBy(cursor.order)
          .limit(window.limit + 1),
      ),
      repositoryQuery(
        this.db.select({ value: count() }).from(schema.project).where(where),
      ),
    ]);

    return this.pagination.createResponse(rows, window, total.value);
  }

  async reassignQuoteWork(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
    projectId: string,
  ) {
    await repositoryQuery(
      tx
        .update(estimatingWork)
        .set({ projectId })
        .where(
          sql`${estimatingWork.quoteId} in (${this.quotes.ownedIds(organizationId, [quoteId])})`,
        ),
    );
  }

  async linkedWork(
    tx: AppTransaction,
    organizationId: string,
    projectIds: string[],
    quoteIds: string[],
  ) {
    const projects = tx
      .select({ id: schema.project.id })
      .from(schema.project)
      .where(
        and(
          eq(schema.project.organizationId, organizationId),
          inArray(schema.project.id, projectIds),
        ),
      );
    const rows = await repositoryQuery(
      tx
        .select({ id: estimatingWork.outboxId })
        .from(estimatingWork)
        .where(
          or(
            projectIds.length
              ? inArray(estimatingWork.projectId, projects)
              : undefined,
            quoteIds.length
              ? sql`${estimatingWork.quoteId} in (${this.quotes.ownedIds(organizationId, quoteIds)})`
              : undefined,
          ),
        ),
    );
    return rows.map(({ id }) => id);
  }

  matchesArchive(
    organizationId: string,
    projectId: SQLWrapper,
    archived: boolean,
  ) {
    const { project } = schema;
    return sql`exists (select 1 from ${project} where ${project.organizationId} = ${organizationId}
      and ${project.id} = ${projectId} and ${project.archived} = ${archived})`;
  }

  async summaries(organizationId: string, ids: string[]) {
    if (!ids.length) return [];
    const { project } = schema;
    return repositoryQuery(
      this.db
        .select({
          id: project.id,
          name: project.name,
          archived: project.archived,
        })
        .from(project)
        .where(
          and(
            eq(project.organizationId, organizationId),
            inArray(project.id, ids),
          ),
        ),
    );
  }

  async require(organizationId: string, id: string) {
    const row = await repositoryQuery(
      this.db.query.project.findFirst({
        where: and(
          eq(schema.project.organizationId, organizationId),
          eq(schema.project.id, id),
        ),
      }),
    );
    if (!row) throw new RepositoryNotFoundError();

    return row;
  }

  async hasCustomerLinks(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ) {
    if (!ids.length) return false;
    const { projectCustomer } = schema;
    const [link] = await repositoryQuery(
      tx
        .select({ id: projectCustomer.projectId })
        .from(projectCustomer)
        .where(
          and(
            eq(projectCustomer.organizationId, organizationId),
            inArray(projectCustomer.customerId, ids),
          ),
        )
        .limit(1),
    );
    return Boolean(link);
  }

  async participants(
    organizationId: string,
    projectIds: string[],
    tx?: AppTransaction,
  ) {
    const rows = await repositoryQuery(
      (tx ?? this.db)
        .select({
          projectId: schema.projectCustomer.projectId,
          customerId: schema.projectCustomer.customerId,
        })
        .from(schema.projectCustomer)
        .where(
          and(
            eq(schema.projectCustomer.organizationId, organizationId),
            inArray(schema.projectCustomer.projectId, projectIds),
          ),
        ),
    );

    return rows;
  }

  async projectParticipants(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
  ) {
    const previous = await repositoryQuery(
      tx
        .select()
        .from(schema.projectCustomer)
        .where(
          and(
            eq(schema.projectCustomer.organizationId, organizationId),
            eq(schema.projectCustomer.projectId, projectId),
          ),
        ),
    );

    return previous;
  }

  async replaceParticipants(
    tx: AppTransaction,
    organizationId: string,
    projectId: string,
    ids: string[],
  ) {
    await repositoryQuery(
      tx
        .delete(schema.projectCustomer)
        .where(
          and(
            eq(schema.projectCustomer.organizationId, organizationId),
            eq(schema.projectCustomer.projectId, projectId),
          ),
        ),
    );
    if (ids.length)
      await repositoryQuery(
        tx.insert(schema.projectCustomer).values(
          ids.map((customerId) => ({
            organizationId,
            projectId,
            customerId,
          })),
        ),
      );
  }

  async update(
    tx: AppTransaction,
    organizationId: string,
    id: string,
    changes: Partial<ProjectRecord>,
  ) {
    const [saved] = await repositoryQuery(
      tx
        .update(schema.project)
        .set(changes)
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            eq(schema.project.id, id),
          ),
        )
        .returning(),
    );

    return saved;
  }

  async archive(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
    archived: boolean,
  ) {
    const saved = await repositoryQuery(
      tx
        .update(schema.project)
        .set({ archived, version: sql`${schema.project.version} + 1` })
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            inArray(schema.project.id, ids),
          ),
        )
        .returning(),
    );

    return saved;
  }

  async remove(tx: AppTransaction, organizationId: string, ids: string[]) {
    await repositoryQuery(
      tx
        .delete(schema.project)
        .where(
          and(
            eq(schema.project.organizationId, organizationId),
            inArray(schema.project.id, ids),
          ),
        ),
    );
  }
}
