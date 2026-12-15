import type { OrganizationActor } from '../types/organization-actor.types.js';
import type { TeamRetentionCheck } from '../../common/types/team-retention.types.js';
import {
  ServiceConflictError,
  ServiceForbiddenError,
  ServiceNotFoundError,
} from '../../common/errors/service.error.js';
import type {
  CloseTeamDto,
  TransferDto,
} from '../dtos/ownership.request.dto.js';
import { TEAM_RETENTION } from '../auth.tokens.js';
import { Injectable, Inject } from '@nestjs/common';
import { APIError } from 'better-auth/api';
import { UNIT_OF_WORK } from '../../database/database.tokens.js';
import type { UnitOfWork } from '../../database/interfaces/unit-of-work.interface.js';
import { MembershipRepository } from '../repositories/membership.repository.js';
import { OrgRole } from '../types/auth-role.types.js';
@Injectable()
export class MembershipService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(TEAM_RETENTION) private readonly checks: TeamRetentionCheck[],
    private readonly repo: MembershipRepository,
  ) {}
  setRole(
    teamId: string,
    userId: string,
    sessionId: string,
    memberId: unknown,
    role: unknown,
  ) {
    return this.work.run(async (tx) => {
      const actor = await this.repo.lock(tx, teamId, userId, sessionId);
      if (actor?.role !== OrgRole.OWNER) throw new APIError('FORBIDDEN');
      if (
        typeof memberId !== 'string' ||
        memberId.includes('@') ||
        (role !== OrgRole.ADMIN && role !== OrgRole.MEMBER)
      )
        throw new APIError('BAD_REQUEST');
      const target = await this.repo.find(tx, teamId, memberId);
      if (!target || target.role === OrgRole.OWNER)
        throw new APIError('BAD_REQUEST');
      if (target.role === role) return target;
      return this.repo.change(tx, teamId, target.id, role);
    });
  }
  transfer(
    actor: OrganizationActor,
    sessionId: string,
    { teamId, memberId }: TransferDto,
  ) {
    return this.work.run(async (tx) => {
      if (teamId !== actor.organizationId) throw new ServiceForbiddenError();
      const current = await this.repo.lock(tx, teamId, actor.userId, sessionId);
      if (current?.role !== OrgRole.OWNER) throw new ServiceForbiddenError();
      const target = await this.repo.find(tx, teamId, memberId);
      if (!target) throw new ServiceNotFoundError();
      if (target.role === OrgRole.OWNER) throw new ServiceConflictError();
      await this.repo.change(tx, teamId, target.id, OrgRole.OWNER);
      await this.repo.change(tx, teamId, current.memberId, OrgRole.ADMIN);
    });
  }
  close(
    actor: OrganizationActor,
    sessionId: string,
    { teamId, name }: CloseTeamDto,
  ) {
    return this.work.run(async (tx) => {
      if (teamId !== actor.organizationId) throw new ServiceForbiddenError();
      const current = await this.repo.lock(tx, teamId, actor.userId, sessionId);
      if (current?.role !== OrgRole.OWNER) throw new ServiceForbiddenError();
      if (current.name !== name) throw new ServiceConflictError();
      for (const retain of this.checks)
        if (await retain(tx, teamId)) throw new ServiceConflictError();
      await this.repo.close(tx, teamId);
    });
  }
  depart(
    teamId: string,
    userId: string,
    sessionId: string,
    reference?: string,
  ) {
    return this.work.run(async (tx) => {
      const actor = await this.repo.lock(tx, teamId, userId, sessionId);
      if (!actor) throw new APIError('FORBIDDEN');
      const target = await this.repo.find(
        tx,
        teamId,
        reference ?? actor.memberId,
      );
      if (!target) throw new APIError('BAD_REQUEST');
      if (
        target.userId !== userId &&
        actor.role !== OrgRole.OWNER &&
        !(actor.role === OrgRole.ADMIN && target.role === OrgRole.MEMBER)
      )
        throw new APIError('FORBIDDEN');
      if (target.role.split(',').includes(OrgRole.OWNER))
        throw new APIError('BAD_REQUEST');
      return this.repo.remove(tx, teamId, target.id, actor.name);
    });
  }
}
