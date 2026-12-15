import { JoinStatus } from '../types/join.types.js';
import { COURSE_NOTICES } from '../../api/notices/notices.tokens.js';
import type { CourseNotices } from '../../api/notices/interfaces/course-notices.interface.js';
import { Inject, Injectable } from '@nestjs/common';
import type { OrganizationActor } from '../types/organization-actor.types.js';
import { UNIT_OF_WORK } from '../../database/database.tokens.js';
import type { UnitOfWork } from '../../database/interfaces/unit-of-work.interface.js';
import {
  ServiceConflictError,
  ServiceForbiddenError,
  ServiceNotFoundError,
} from '../../common/errors/service.error.js';
import type { AppTransaction } from '../../database/types/database.types.js';
import type { JoinQueryDto } from '../dtos/join.request.dto.js';
import { JoinRepository } from '../repositories/join.repository.js';
import { OrgRole } from '../types/auth-role.types.js';
@Injectable()
export class JoinService {
  constructor(
    @Inject(COURSE_NOTICES)
    private readonly notices: Pick<CourseNotices, 'send'>,
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    private readonly repo: JoinRepository,
  ) {}
  list(filter: { userId: string } | { teamId: string }, query: JoinQueryDto) {
    return this.repo.list(filter, query);
  }
  private async manager(tx: AppTransaction, actor: OrganizationActor) {
    const { role, team } = await this.repo.lock(
      tx,
      actor.organizationId,
      actor.userId,
    );
    if (!team || (role !== OrgRole.OWNER && role !== OrgRole.ADMIN))
      throw new ServiceForbiddenError();
    return team;
  }
  code(actor: OrganizationActor) {
    return this.work.run(async (tx) => {
      await this.manager(tx, actor);
      return this.repo.code(tx, actor.organizationId);
    });
  }
  apply(userId: string, code: string) {
    return this.work.run(async (tx) => {
      const key = await this.repo.findTeam(tx, code);
      if (!key) throw new ServiceNotFoundError();
      const { role, team } = await this.repo.lock(tx, key.teamId, userId);
      if (!team) throw new ServiceNotFoundError();
      if (role) throw new ServiceConflictError();
      const request = await this.repo.save(tx, key.teamId, userId);
      if (!request) return;
      for (const { recipient } of await this.repo.managers(tx, key.teamId)) {
        await this.notices.send(tx, {
          recipient,
          outcome: 'application:' + request.id,
          subject: 'Új csatlakozási kérelem',
          detail: team.name + ' · Döntésedre vár egy kérelem.',
          href:
            '/team?team=' +
            key.teamId +
            '&application=' +
            request.id +
            '#applications',
        });
      }
    });
  }
  decide(actor: OrganizationActor, id: string, approve: boolean) {
    return this.work.run(async (tx) => {
      const team = await this.manager(tx, actor);
      const teamId = actor.organizationId;
      const request = await this.repo.current(tx, teamId, id);
      if (!request) throw new ServiceNotFoundError();
      if (request.status !== JoinStatus.PENDING)
        throw new ServiceConflictError();
      if (approve && !(await this.repo.lock(tx, teamId, request.userId)).role) {
        if ((await this.repo.size(tx, teamId)) >= 100)
          throw new ServiceConflictError();
        await this.repo.addMember(tx, teamId, request.userId, team.name);
      }
      await this.repo.decide(tx, teamId, id, actor.userId, approve);
      await this.notices.send(tx, {
        recipient: request.userId,
        outcome: 'decision:' + request.id,
        subject: approve
          ? 'Jóváhagyták a kérelmedet'
          : 'Elutasították a kérelmedet',
        detail: team.name,
        href: '/team?decision=' + request.id + '#joins',
      });
    });
  }
}
