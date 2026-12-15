import { StaffRole } from '../types/staff.types.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { asc, desc, eq, gt, lt, count } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { randomUUIDv7 } from 'node:crypto';
import {
  staffPermission,
  staffAudit as audit,
} from '../models/staff.schema.js';
import type { StaffAction } from '../types/staff.types.js';
@Injectable()
export class StaffRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}

  async lockAdmins(tx: AppTransaction) {
    await tx
      .select({ id: staffPermission.userId })
      .from(staffPermission)
      .where(eq(staffPermission.role, StaffRole.SUPER))
      .orderBy(asc(staffPermission.userId))
      .for('update');
  }

  async assign(tx: AppTransaction, userId: string, role: StaffRole | null) {
    if (!role) {
      await tx
        .delete(staffPermission)
        .where(eq(staffPermission.userId, userId));
      return;
    }
    await tx
      .insert(staffPermission)
      .values({ userId, role })
      .onConflictDoUpdate({ target: staffPermission.userId, set: { role } });
  }

  async role(id: string, tx?: AppTransaction) {
    const query = (tx ?? this.db)
      .select({ role: staffPermission.role })
      .from(staffPermission)
      .where(eq(staffPermission.userId, id));
    const [actor] = await repositoryQuery(tx ? query.for('update') : query);
    return actor?.role;
  }

  async log(
    tx: AppTransaction,
    actor: string,
    target: string,
    action: StaffAction,
    outcome: string,
  ) {
    await tx
      .insert(audit)
      .values({ id: randomUUIDv7(), actor, target, action, outcome });
  }

  async history(query: CursorPaginationRequestDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const rows = await repositoryQuery(
      this.db
        .select({
          id: audit.id,
          actor: audit.actor,
          target: audit.target,
          action: audit.action,
          outcome: audit.outcome,
          createdAt: audit.createdAt,
        })
        .from(audit)
        .where(anchor ? (backwards ? gt : lt)(audit.id, anchor) : undefined)
        .orderBy((backwards ? asc : desc)(audit.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ n: count() }).from(audit),
    );
    return this.pagination.createResponse(rows, window, total.n);
  }
}
