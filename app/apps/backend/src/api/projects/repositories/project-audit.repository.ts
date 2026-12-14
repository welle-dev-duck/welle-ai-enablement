import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { Inject, Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, count, eq, sql } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { cursorQuery } from '../../../database/utils/cursor-query.js';
import { project, projectAudit } from '../models/project.schema.js';
import type { ProjectAudit } from '../interfaces/project-audit.interface.js';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import type { MemberActivityContribution } from '../../organizations/interfaces/member-activity-contribution.interface.js';
import { QUOTE_PROJECT_READS } from '../../quotes/quotes.tokens.js';
import type { QuoteProjectReads } from '../../quotes/interfaces/quote-project-reads.interface.js';
import {
  AuditActorKind,
  ProjectAuditAction,
  type ProjectAuditActor,
} from '../types/project-audit.types.js';

@Injectable()
export class ProjectAuditRepository
  implements ProjectAudit, MemberActivityContribution
{
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
    @Inject(QUOTE_PROJECT_READS) private readonly quotes: QuoteProjectReads,
  ) {}

  async history(
    organizationId: string,
    input: ListWorkspaceDto,
    projectId?: string,
  ) {
    const window = this.pagination.window(input);
    const cursor = cursorQuery(projectAudit.id, window);
    const where = and(
      eq(projectAudit.organizationId, organizationId),
      projectId ? eq(projectAudit.projectId, projectId) : undefined,
    );
    const [data, [total]] = await Promise.all([
      repositoryQuery(
        this.db
          .select()
          .from(projectAudit)
          .where(and(where, cursor.predicate))
          .orderBy(cursor.order)
          .limit(window.limit + 1),
      ),
      repositoryQuery(
        this.db.select({ value: count() }).from(projectAudit).where(where),
      ),
    ]);
    return this.pagination.createResponse(data, window, total.value);
  }

  async statistics(organizationId: string) {
    const [value] = await repositoryQuery(
      this.db
        .select({
          quotesCreated: sql<number>`count(*) filter (where ${projectAudit.action}='quote.created')::int`,
          quotesDeleted: sql<number>`count(*) filter (where ${projectAudit.action}='quote.deleted')::int`,
          quotesPublished: sql<number>`count(distinct ${projectAudit.quoteId}) filter (where ${projectAudit.action}='offer.published')::int`,
          projectsDeleted: sql<number>`count(*) filter (where ${projectAudit.action}='project.deleted')::int`,
        })
        .from(projectAudit)
        .where(eq(projectAudit.organizationId, organizationId)),
    );
    return value;
  }

  select(organizationId: string, userId: string) {
    return sql`
      select ${projectAudit.id}, ${projectAudit.action},
        coalesce(activity_quote.title, ${project.name}, '') as target,
        activity_quote.id as quote_id, ${project.id} as project_id, ${projectAudit.createdAt}
      from ${projectAudit}
      left join (${this.quotes.activityTargets(organizationId)}) activity_quote on activity_quote.id = ${projectAudit.quoteId}
      left join ${project} on ${project.organizationId} = ${organizationId} and ${project.id} = ${projectAudit.projectId}
      where ${projectAudit.organizationId} = ${organizationId} and ${projectAudit.userId} = ${userId}
    `;
  }

  async quoteWasCreated(
    tx: AppTransaction,
    organizationId: string,
    quoteId: string,
  ) {
    const [event] = await repositoryQuery(
      tx
        .select({ id: projectAudit.id })
        .from(projectAudit)
        .where(
          and(
            eq(projectAudit.organizationId, organizationId),
            eq(projectAudit.quoteId, quoteId),
            eq(projectAudit.action, ProjectAuditAction.QUOTE_CREATED),
          ),
        )
        .limit(1),
    );
    return Boolean(event);
  }

  record(
    transaction: AppTransaction,
    actor: ProjectAuditActor,
    action: ProjectAuditAction,
    projectId: string | null,
    quoteId: string | null = null,
    metadata: Record<string, string | number | boolean | null> = {},
    publicationId: string | null = null,
  ) {
    return repositoryQuery(
      transaction.insert(projectAudit).values({
        id: randomUUIDv7(),
        organizationId: actor.organizationId,
        userId: actor.userId,
        actorKind: actor.actorKind ?? AuditActorKind.MEMBER,
        action,
        projectId,
        quoteId,
        publicationId,
        metadata,
      }),
    );
  }
}
