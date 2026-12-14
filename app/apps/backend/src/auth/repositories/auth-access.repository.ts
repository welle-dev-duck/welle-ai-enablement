import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq, sql } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type {
  AppDatabase,
  AppTransaction,
} from '../../database/types/database.types.js';
import type { AuthAccess } from '../interfaces/auth-access.interface.js';
import type { OrganizationMemberships } from '../interfaces/organization-memberships.interface.js';
import { repositoryQuery } from '../../database/utils/repository-query.js';
import { member, memberActivity, user } from '../models/auth.schema.js';
import type { MemberActivityAction } from '../types/member-activity.types.js';

@Injectable()
export class AuthAccessRepository
  implements AuthAccess, OrganizationMemberships
{
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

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

  membership(organizationId: string, userId: string) {
    return repositoryQuery(
      this.db.query.member.findFirst({
        where: and(
          eq(member.organizationId, organizationId),
          eq(member.userId, userId),
        ),
        columns: { id: true, role: true },
      }),
    );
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
