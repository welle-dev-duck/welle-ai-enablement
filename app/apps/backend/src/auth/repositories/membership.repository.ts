import type { OrgRole } from '../types/auth-role.types.js';
import { Injectable } from '@nestjs/common';
import { and, eq, gt } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type { AppTransaction } from '../../database/types/database.types.js';
import {
  member,
  user,
  organization,
  session,
  memberActivity,
} from '../models/auth.schema.js';
import { MemberActivityAction } from '../types/member-activity.types.js';
@Injectable()
export class MembershipRepository {
  async lock(
    tx: AppTransaction,
    teamId: string,
    actor: string,
    sessionId: string,
  ) {
    const [team] = await tx
      .select({
        name: organization.name,
        role: member.role,
        memberId: member.id,
      })
      .from(organization)
      .innerJoin(
        member,
        and(
          eq(member.organizationId, organization.id),
          eq(member.userId, actor),
        ),
      )
      .innerJoin(
        session,
        and(
          eq(session.activeOrganizationId, organization.id),
          eq(session.userId, actor),
          eq(session.id, sessionId),
          gt(session.expiresAt, new Date()),
        ),
      )
      .where(eq(organization.id, teamId))
      .for('update');
    return team;
  }
  async find(tx: AppTransaction, teamId: string, reference: string) {
    const [row] = await tx
      .select({ member })
      .from(member)
      .innerJoin(user, eq(member.userId, user.id))
      .where(
        and(
          eq(member.organizationId, teamId),
          reference.includes('@')
            ? eq(user.email, reference.toLowerCase())
            : eq(member.id, reference),
        ),
      )
      .for('update', { of: member });
    return row?.member;
  }
  async change(tx: AppTransaction, teamId: string, id: string, role: OrgRole) {
    const [updated] = await tx
      .update(member)
      .set({ role })
      .where(and(eq(member.organizationId, teamId), eq(member.id, id)))
      .returning();
    await tx.insert(memberActivity).values({
      id: randomUUIDv7(),
      organizationId: teamId,
      userId: updated.userId,
      action: MemberActivityAction.ROLE_CHANGED,
      target: role,
      targetId: id,
    });
    return updated;
  }
  async close(tx: AppTransaction, teamId: string) {
    await tx
      .update(session)
      .set({ activeOrganizationId: null })
      .where(eq(session.activeOrganizationId, teamId));
    await tx.delete(organization).where(eq(organization.id, teamId));
  }
  async remove(tx: AppTransaction, teamId: string, id: string, name: string) {
    const [removed] = await tx
      .delete(member)
      .where(and(eq(member.id, id), eq(member.organizationId, teamId)))
      .returning();
    await tx
      .update(session)
      .set({ activeOrganizationId: null })
      .where(
        and(
          eq(session.userId, removed.userId),
          eq(session.activeOrganizationId, teamId),
        ),
      );
    await tx.insert(memberActivity).values({
      id: randomUUIDv7(),
      organizationId: teamId,
      userId: removed.userId,
      action: MemberActivityAction.REMOVED,
      target: name,
      targetId: id,
    });
    return removed;
  }
}
