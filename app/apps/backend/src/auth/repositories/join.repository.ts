import { JoinStatus } from '../types/join.types.js';
import type { JoinQueryDto } from '../dtos/join.request.dto.js';
import { CursorPaginationService } from '../../common/pagination/cursor-pagination.service.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { inArray, and, asc, desc, eq, gt, lt, count } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../database/types/database.types.js';
import { repositoryQuery } from '../../database/utils/repository-query.js';
import { randomUUIDv7 } from 'node:crypto';
import {
  joinCode,
  joinRequest as r,
  organization,
  user,
  member,
  memberActivity,
} from '../models/auth.schema.js';
import { MemberActivityAction } from '../types/member-activity.types.js';
import { OrgRole } from '../types/auth-role.types.js';
@Injectable()
export class JoinRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}
  async list(
    filter: { userId: string } | { teamId: string },
    query: JoinQueryDto,
  ) {
    const scope = and(
      query.request ? eq(r.id, query.request) : undefined,
      'teamId' in filter
        ? eq(r.teamId, filter.teamId)
        : eq(r.userId, filter.userId),
    );
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const rows = await repositoryQuery(
      this.db
        .select({
          id: r.id,
          team: organization.name,
          email: user.email,
          status: r.status,
          createdAt: r.createdAt,
        })
        .from(r)
        .innerJoin(user, eq(r.userId, user.id))
        .innerJoin(organization, eq(organization.id, r.teamId))
        .where(
          and(scope, anchor ? (backwards ? gt : lt)(r.id, anchor) : undefined),
        )
        .orderBy((backwards ? asc : desc)(r.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ n: count() }).from(r).where(scope),
    );
    return this.pagination.createResponse(rows, window, total.n);
  }
  async code(tx: AppTransaction, teamId: string) {
    await tx
      .insert(joinCode)
      .values({ teamId, code: randomUUIDv7() })
      .onConflictDoNothing();
    const [row] = await tx
      .select({ code: joinCode.code })
      .from(joinCode)
      .where(eq(joinCode.teamId, teamId));
    return row;
  }
  async findTeam(tx: AppTransaction, code: string) {
    const [team] = await tx
      .select()
      .from(joinCode)
      .where(eq(joinCode.code, code));
    return team;
  }
  async save(tx: AppTransaction, teamId: string, userId: string) {
    const [saved] = await tx
      .insert(r)
      .values({ teamId, userId, id: randomUUIDv7() })
      .onConflictDoNothing()
      .returning({ id: r.id });
    return saved;
  }
  async managers(tx: AppTransaction, teamId: string) {
    return tx
      .select({ recipient: member.userId })
      .from(member)
      .where(
        and(
          eq(member.organizationId, teamId),
          inArray(member.role, [OrgRole.OWNER, OrgRole.ADMIN]),
        ),
      )
      .orderBy(member.userId);
  }
  async lock(tx: AppTransaction, teamId: string, userId: string) {
    const [team] = await tx
      .select({ name: organization.name })
      .from(organization)
      .where(eq(organization.id, teamId))
      .for('update');
    const [person] = await tx
      .select({ role: member.role })
      .from(member)
      .where(and(eq(member.organizationId, teamId), eq(member.userId, userId)))
      .for('update');
    return { team, role: person?.role };
  }
  async current(tx: AppTransaction, teamId: string, id: string) {
    const [row] = await tx
      .select()
      .from(r)
      .where(and(eq(r.id, id), eq(r.teamId, teamId)))
      .for('update');
    return row;
  }
  async size(tx: AppTransaction, teamId: string) {
    const [total] = await tx
      .select({ n: count() })
      .from(member)
      .where(eq(member.organizationId, teamId));
    return total.n;
  }
  async addMember(
    tx: AppTransaction,
    organizationId: string,
    userId: string,
    team: string,
    role: OrgRole = OrgRole.MEMBER,
  ) {
    const id = randomUUIDv7();
    const [saved] = await tx
      .insert(member)
      .values({
        id,
        organizationId,
        userId,
        role,
        createdAt: new Date(),
      })
      .returning();
    await tx.insert(memberActivity).values({
      id: randomUUIDv7(),
      organizationId,
      userId,
      action: MemberActivityAction.JOINED,
      target: team,
      targetId: id,
    });
    return saved;
  }
  async decide(
    tx: AppTransaction,
    teamId: string,
    id: string,
    decidedBy: string,
    approve: boolean,
  ) {
    await tx
      .update(r)
      .set({
        status: approve ? JoinStatus.APPROVED : JoinStatus.DECLINED,
        decidedBy,
        decidedAt: new Date(),
      })
      .where(and(eq(r.teamId, teamId), eq(r.id, id)));
  }
}
