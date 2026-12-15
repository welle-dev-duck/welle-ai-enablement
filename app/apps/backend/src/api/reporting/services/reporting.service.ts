import { reportCsv } from './report-csv.js';
import { Inject, Injectable } from '@nestjs/common';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import {
  AUTH_ACCESS,
  ORGANIZATION_IDENTITIES,
} from '../../../auth/auth.tokens.js';
import type { AuthAccess } from '../../../auth/interfaces/auth-access.interface.js';
import type { OrganizationIdentities } from '../../../auth/interfaces/organization-identities.interface.js';
import type { CourseLicenses } from '../../licensing/interfaces/course-licenses.interface.js';
import { COURSE_LICENSES } from '../../licensing/licensing.tokens.js';
import { LEARNING_SUMMARIES } from '../../learning/learning.tokens.js';
import type { LearningSummaries } from '../../learning/interfaces/learning-summaries.interface.js';
import { CATALOG_READS } from '../../catalog/catalog.tokens.js';
import type { CatalogReads } from '../../catalog/interfaces/catalog-reads.interface.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import {
  ServiceConflictError,
  ServiceForbiddenError,
} from '../../../common/errors/service.error.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import type { ReportQueryDto } from '../dtos/report.request.dto.js';
import type { ReportRowDto } from '../dtos/report.response.dto.js';
import { ReportStatus } from '../types/report.types.js';
@Injectable()
export class ReportingService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(AUTH_ACCESS)
    private readonly members: Pick<AuthAccess, 'currentMembers'>,
    @Inject(ORGANIZATION_IDENTITIES)
    private readonly teams: Pick<OrganizationIdentities, 'lockBilling'>,
    @Inject(COURSE_LICENSES)
    private readonly licenses: Pick<CourseLicenses, 'teamClaims'>,
    @Inject(LEARNING_SUMMARIES) private readonly learning: LearningSummaries,
    @Inject(CATALOG_READS)
    private readonly catalog: Pick<CatalogReads, 'content'>,
    private readonly pagination: CursorPaginationService,
  ) {}
  private visible(
    actor: OrganizationActor,
    sessionId: string,
    query: ReportQueryDto,
  ) {
    return this.work.run(async (tx) => {
      if (query.expectedTeam && query.expectedTeam !== actor.organizationId)
        throw new ServiceConflictError();
      if (!(await this.teams.lockBilling(tx, actor, sessionId)))
        throw new ServiceForbiddenError();
      const members = await this.members.currentMembers(
        tx,
        actor.organizationId,
      );
      const { seats, claims } = await this.licenses.teamClaims(
        tx,
        actor.organizationId,
        members.map((m) => m.userId),
        query.course,
      );
      const rows: ReportRowDto[] = [];
      // At most 100 current members and one license per person and course. External claimants never enter this projection.
      for (const id of new Set(claims.map((c) => c.course))) {
        const { course } = await this.catalog.content(id, tx);
        const selected = claims.filter((c) => c.course === id && c.learnerId);
        const summaries = await this.learning.summaries(
          tx,
          id,
          course.lessons.map((l) => l.id),
          selected.map((c) => c.learnerId!),
        );
        for (const result of summaries) {
          const person = members.find((m) => m.userId === result.learnerId)!;
          const claim = selected.find((c) => c.learnerId === result.learnerId)!;
          const status = result.completedAt
            ? ReportStatus.COMPLETED
            : result.lastActivity
              ? ReportStatus.STARTED
              : ReportStatus.NEW;
          if (query.status && status !== query.status) continue;
          rows.push({
            id: claim.id,
            email: person.email,
            course: course.title,
            progress: result.progress,
            status,
            completedAt: result.completedAt,
            lastActivity:
              result.lastActivity && result.lastActivity >= person.joined
                ? result.lastActivity
                : null,
          });
        }
      }
      return {
        seats,
        rows: rows.sort((a, b) => (a.id === b.id ? 0 : a.id > b.id ? -1 : 1)),
      };
    });
  }
  async download(
    actor: OrganizationActor,
    sessionId: string,
    query: ReportQueryDto,
  ) {
    return reportCsv((await this.visible(actor, sessionId, query)).rows);
  }
  async list(
    actor: OrganizationActor,
    sessionId: string,
    query: ReportQueryDto,
  ) {
    const { rows, seats } = await this.visible(actor, sessionId, query);
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const page = rows.filter(
      (row) => !anchor || (backwards ? row.id > anchor : row.id < anchor),
    );
    if (backwards) page.reverse();
    const { data, pagination } = this.pagination.createResponse(
      page.slice(0, limit + 1),
      window,
      rows.length,
    );
    return { seats, data, pagination };
  }
}
