import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, gt, sql } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type {
  AppDatabase,
  AppTransaction,
} from '../../database/types/database.types.js';
import type { AuthAccess } from '../interfaces/auth-access.interface.js';
import type { OrganizationMemberships } from '../interfaces/organization-memberships.interface.js';
import { repositoryQuery } from '../../database/utils/repository-query.js';
import {
  member,
  organization,
  memberActivity,
  user,
  session,
} from '../models/auth.schema.js';
import type { MemberActivityAction } from '../types/member-activity.types.js';

@Injectable()
export class AuthAccessRepository
  implements AuthAccess, OrganizationMemberships
{
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  async invitedRecipient(tx: AppTransaction, email: string) {
    const [row] = await tx
      .select({ id: user.id })
      .from(user)
      .where(and(eq(user.email, email), eq(user.emailVerified, true)));
    return row?.id;
  }
  async noticeEmail(tx: AppTransaction, id: string) {
    const [row] = await tx
      .select({ email: user.email })
      .from(user)
      .where(and(eq(user.id, id), eq(user.emailVerified, true)));
    return row?.email;
  }
  async accountState(tx: AppTransaction, id: string) {
    const [state] = await tx
      .select({ banned: user.banned })
      .from(user)
      .where(eq(user.id, id))
      .for('update');
    return state;
  }
  async suspend(tx: AppTransaction, id: string, banned: boolean) {
    await tx
      .update(user)
      .set({ banned, banReason: null, banExpires: null })
      .where(eq(user.id, id));
    if (banned) await tx.delete(session).where(eq(session.userId, id));
  }
  async supportAccount(email: string) {
    const [person] = await repositoryQuery(
      this.db
        .select({ id: user.id, email: user.email, banned: user.banned })
        .from(user)
        .where(eq(user.email, email))
        .limit(1),
    );
    if (!person) return;
    const teams = await repositoryQuery(
      this.db
        .select({
          id: organization.id,
          name: organization.name,
          role: member.role,
        })
        .from(member)
        .innerJoin(organization, eq(organization.id, member.organizationId))
        .where(eq(member.userId, person.id))
        .orderBy(desc(member.id)),
    );
    return { ...person, teams };
  }
  currentMembers(tx: AppTransaction, teamId: string) {
    return tx
      .select({ userId: user.id, email: user.email, joined: member.createdAt })
      .from(member)
      .innerJoin(user, eq(member.userId, user.id))
      .where(eq(member.organizationId, teamId))
      .for('share', { of: member });
  }
  async lockUser(tx: AppTransaction, userId: string) {
    await repositoryQuery(
      tx
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, userId))
        .for('update'),
    );
  }

  async hasMembership(organizationId: string, userId: string) {
    const [membership] = await repositoryQuery(
      this.db
        .select({ id: member.id })
        .from(member)
        .where(
          and(
            eq(member.organizationId, organizationId),
            eq(member.userId, userId),
          ),
        )
        .limit(1),
    );
    return Boolean(membership);
  }

  async memberUserId(organizationId: string, memberId: string) {
    const [membership] = await repositoryQuery(
      this.db
        .select({ userId: member.userId })
        .from(member)
        .where(
          and(
            eq(member.organizationId, organizationId),
            eq(member.id, memberId),
          ),
        )
        .limit(1),
    );
    return membership?.userId;
  }

  memberActivity(organizationId: string, userId: string) {
    return sql`select ${memberActivity.id}, ${memberActivity.action}, ${memberActivity.target},
        null::text as quote_id, null::text as project_id, ${memberActivity.createdAt}
      from ${memberActivity} where ${memberActivity.organizationId} = ${organizationId} and ${memberActivity.userId} = ${userId}`;
  }

  async membership(organizationId: string, userId: string, sessionId: string) {
    // Both teams may still be valid memberships after switching tabs.
    const [current] = await repositoryQuery(
      this.db
        .select({ id: member.id, role: member.role })
        .from(member)
        .innerJoin(
          session,
          and(
            eq(session.userId, member.userId),
            eq(session.activeOrganizationId, member.organizationId),
          ),
        )
        .where(
          and(
            eq(session.id, sessionId),
            gt(session.expiresAt, new Date()),
            eq(member.organizationId, organizationId),
            eq(member.userId, userId),
          ),
        )
        .limit(1),
    );
    return current;
  }

  latestMembership(userId: string) {
    return repositoryQuery(
      this.db.query.member.findFirst({
        where: eq(member.userId, userId),
        orderBy: desc(member.createdAt),
        columns: { organizationId: true },
      }),
    );
  }

  async verifiedRecipient(id: string, email: string) {
    const [recipient] = await repositoryQuery(
      this.db
        .select({ id: user.id })
        .from(user)
        .where(
          and(
            eq(user.id, id),
            eq(user.email, email),
            eq(user.emailVerified, true),
          ),
        )
        .limit(1),
    );
    return Boolean(recipient);
  }

  async preferredLocale(email: string) {
    const [record] = await repositoryQuery(
      this.db
        .select({ locale: user.preferredLocale })
        .from(user)
        .where(eq(user.email, email))
        .limit(1),
    );
    return record?.locale;
  }

  async recordActivity(
    organizationId: string,
    userId: string,
    action: MemberActivityAction,
    target: string,
    targetId: string,
  ) {
    await repositoryQuery(
      this.db.insert(memberActivity).values({
        id: randomUUIDv7(),
        organizationId,
        userId,
        action,
        target,
        targetId,
      }),
    );
  }
}
