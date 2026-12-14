import { ServiceNotFoundError } from '../../../common/errors/service.error.js';
import { MemberActivityRepository } from '../repositories/member-activity.repository.js';
import { Inject, Injectable, Optional } from '@nestjs/common';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import { AUTH_ACCESS } from '../../../auth/auth.tokens.js';
import type { AuthAccess } from '../../../auth/interfaces/auth-access.interface.js';
import type { MemberActivityContribution } from '../interfaces/member-activity-contribution.interface.js';
import { MEMBER_ACTIVITY_CONTRIBUTION } from '../organizations.tokens.js';

@Injectable()
export class MemberActivityService {
  constructor(
    private readonly repository: MemberActivityRepository,

    @Inject(AUTH_ACCESS) private readonly access: AuthAccess,
    @Optional()
    @Inject(MEMBER_ACTIVITY_CONTRIBUTION)
    private readonly contribution?: MemberActivityContribution,
  ) {}

  async activity(organizationId: string, id: string, input: ListWorkspaceDto) {
    const userId = await this.access.memberUserId(organizationId, id);
    if (!userId) throw new ServiceNotFoundError();
    const access = this.access.memberActivity(organizationId, userId);
    const work = this.contribution?.select(organizationId, userId);
    const { data, pagination } = await this.repository.list(
      access,
      work,
      input,
    );
    return {
      data: data.map((row) => ({
        id: row.id,
        action: row.action,
        target: row.target,
        quoteId: row.quote_id,
        projectId: row.project_id,
        createdAt: new Date(row.created_at).toISOString(),
      })),
      pagination,
    };
  }
}
