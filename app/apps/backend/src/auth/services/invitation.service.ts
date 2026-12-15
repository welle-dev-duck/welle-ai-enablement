import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APIError } from 'better-auth/api';
import { z } from 'zod';
import { signInOrigin } from '../../config/web-origins.js';
import { UNIT_OF_WORK } from '../../database/database.tokens.js';
import type { UnitOfWork } from '../../database/interfaces/unit-of-work.interface.js';
import { COURSE_NOTICES } from '../../api/notices/notices.tokens.js';
import type { CourseNotices } from '../../api/notices/interfaces/course-notices.interface.js';
import { OrgRole } from '../types/auth-role.types.js';
import { authEmailMessages } from '../types/auth-email.types.js';
import { MembershipRepository } from '../repositories/membership.repository.js';
import { JoinRepository } from '../repositories/join.repository.js';
import { InvitationRepository } from '../repositories/invitation.repository.js';

@Injectable()
export class InvitationService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(COURSE_NOTICES)
    private readonly notices: Pick<CourseNotices, 'invitation'>,
    private readonly config: ConfigService,
    private readonly membership: MembershipRepository,
    private readonly joins: JoinRepository,
    private readonly invites: InvitationRepository,
  ) {}

  create(
    teamId: string,
    actor: string,
    sessionId: string,
    address: unknown,
    role: unknown,
  ) {
    const validated = z.email().max(254).safeParse(address);
    if (!validated.success) throw new APIError('BAD_REQUEST');
    const email = validated.data.toLowerCase();
    return this.work.run(async (tx) => {
      const manager = await this.membership.lock(tx, teamId, actor, sessionId);
      if (
        !manager ||
        (manager.role !== OrgRole.OWNER && manager.role !== OrgRole.ADMIN) ||
        (role !== OrgRole.MEMBER &&
          !(role === OrgRole.ADMIN && manager.role === OrgRole.OWNER))
      )
        throw new APIError('FORBIDDEN');
      if (await this.membership.find(tx, teamId, email))
        throw new APIError('BAD_REQUEST');
      const { row, fresh } = await this.invites.issue(
        tx,
        teamId,
        actor,
        email,
        role,
      );
      if (row.role !== role) throw new APIError('CONFLICT');
      if (fresh) {
        const href = signInOrigin(this.config) + '/auth/invitation/' + row.id;
        const messages = authEmailMessages.hu;
        await this.notices.invitation(
          tx,
          row.id,
          {
            to: email,
            subject: messages.inviteSubject + ': ' + manager.name,
            text: messages.inviteText + ' ' + href,
          },
          manager.name,
          href,
        );
      }
      return row;
    });
  }

  accept(value: unknown, userId: string, sessionId: string) {
    const id = z.uuidv7().safeParse(value);
    if (!id.success) throw new APIError('BAD_REQUEST');
    return this.work.run(async (tx) => {
      const teamId = await this.invites.destination(tx, id.data);
      if (!teamId) throw new APIError('BAD_REQUEST');
      const { team, role } = await this.joins.lock(tx, teamId, userId);
      if (!team || role || (await this.joins.size(tx, teamId)) >= 100)
        throw new APIError('BAD_REQUEST');
      const invitation = await this.invites.take(
        tx,
        id.data,
        teamId,
        userId,
        sessionId,
      );
      if (
        !invitation ||
        (invitation.role !== OrgRole.MEMBER &&
          invitation.role !== OrgRole.ADMIN)
      )
        throw new APIError('BAD_REQUEST');
      const member = await this.joins.addMember(
        tx,
        teamId,
        userId,
        team.name,
        invitation.role,
      );
      return { member, invitation };
    });
  }
}
