import { COURSE_NOTICES } from '../../notices/notices.tokens.js';
import type { CourseNotices } from '../../notices/interfaces/course-notices.interface.js';
import { CATALOG_PUBLICATION } from '../../catalog/catalog.tokens.js';
import type { CatalogPublication } from '../../catalog/interfaces/catalog-reads.interface.js';
import type {
  PublicationDto,
  GrantDto,
  StaffAccessDto,
} from '../dtos/staff.request.dto.js';
import { AccessAction } from '../types/staff.types.js';
import { ServiceConflictError } from '../../../common/errors/service.error.js';
import { Inject, Injectable } from '@nestjs/common';
import type { AppTransaction } from '../../../database/types/database.types.js';
import { AUTH_ACCESS } from '../../../auth/auth.tokens.js';
import type { AuthAccess } from '../../../auth/interfaces/auth-access.interface.js';
import type { CourseLicenses } from '../../licensing/interfaces/course-licenses.interface.js';
import { COURSE_LICENSES } from '../../licensing/licensing.tokens.js';
import { ORDER_READS } from '../../orders/orders.tokens.js';
import type { OrderReads } from '../../orders/interfaces/order-reads.interface.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import {
  ServiceForbiddenError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { StaffRepository } from '../repositories/staff.repository.js';
import { StaffRole, StaffAction } from '../types/staff.types.js';
import type { LookupDto } from '../dtos/staff.request.dto.js';
import type { SupportAccountDto } from '../dtos/staff.response.dto.js';
@Injectable()
export class StaffService {
  constructor(
    @Inject(COURSE_NOTICES) private readonly notices: CourseNotices,
    @Inject(CATALOG_PUBLICATION)
    private readonly publication: CatalogPublication,
    private readonly repo: StaffRepository,
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(AUTH_ACCESS)
    private readonly users: Pick<
      AuthAccess,
      'supportAccount' | 'suspend' | 'accountState'
    >,
    @Inject(ORDER_READS) private readonly orders: OrderReads,
    @Inject(COURSE_LICENSES)
    private readonly licenses: Pick<
      CourseLicenses,
      'complimentary' | 'supportClaims' | 'capacities' | 'replaceByOrder'
    >,
  ) {}

  async me(id: string, tx?: AppTransaction) {
    const role = await this.repo.role(id, tx);
    if (role !== StaffRole.SUPPORT && role !== StaffRole.SUPER)
      throw new ServiceForbiddenError();
    return { role };
  }

  async audit(actor: string, query: CursorPaginationRequestDto) {
    await this.me(actor);
    return this.repo.history(query);
  }

  async lookup(actor: string, query: LookupDto): Promise<SupportAccountDto> {
    await this.me(actor);
    const account = await this.users.supportAccount(query.email.toLowerCase());
    if (!account) throw new ServiceNotFoundError();
    const { id, email, teams, banned } = account;
    const [role, orders, claims] = await Promise.all([
      this.repo.role(id),
      this.orders.history({ buyer: id }, query),
      this.licenses.supportClaims(id),
    ]);
    const batches = await this.licenses.capacities(
      orders.data.map((o) => o.id),
    );
    const data = orders.data.map((o) => {
      const batch = batches.find((b) => b.id === o.id);
      return {
        id: o.id,
        course: o.courseTitle ?? o.course,
        team: o.teamName,
        remaining: batch?.remaining ?? null,
        disabled: batch?.disabled ?? false,
        quantity: o.quantity,
        status: o.status,
        total: o.total,
        createdAt: o.createdAt,
      };
    });
    return {
      id,
      email,
      teams,
      suspended: Boolean(banned),
      role: role ?? null,
      claims,
      orders: { data, pagination: orders.pagination },
    };
  }

  private async superAdmin(actor: string, tx: AppTransaction) {
    if (
      (await this.me(actor, tx)).role !== StaffRole.SUPER ||
      (await this.users.accountState(tx, actor))?.banned
    )
      throw new ServiceForbiddenError();
  }

  async offers(actor: string) {
    return this.work.run(async (tx) => {
      await this.superAdmin(actor, tx);
      return this.publication.list(tx);
    });
  }

  async publish(actor: string, input: PublicationDto) {
    const saved = await this.work.run(async (tx) => {
      await this.superAdmin(actor, tx);
      const ok = await this.publication.updateOffer(tx, input);
      await this.repo.log(
        tx,
        actor,
        [
          input.courseId,
          'v' + input.version,
          input.price + ' Ft',
          input.listed ? 'pilot' : '–',
        ].join(' · '),
        StaffAction.UPDATE,
        ok ? 'success' : 'stale',
      );
      return ok;
    });
    if (!saved) throw new ServiceConflictError();
  }

  async access(actor: string, { userId, action }: StaffAccessDto) {
    const outcome = await this.work.run(async (tx) => {
      await this.repo.lockAdmins(tx);
      await this.superAdmin(actor, tx);
      const target = await this.users.accountState(tx, userId);
      const result = actor === userId ? 'self' : target ? 'success' : 'missing';
      if (result === 'success') {
        if (action === AccessAction.SUSPEND || action === AccessAction.RESTORE)
          await this.users.suspend(tx, userId, action === AccessAction.SUSPEND);
        else
          await this.repo.assign(
            tx,
            userId,
            action === AccessAction.REVOKE ? null : action,
          );
      }
      await this.repo.log(tx, actor, userId, `access.${action}`, result);
      return result;
    });
    if (outcome === 'self') throw new ServiceConflictError();
    if (outcome === 'missing') throw new ServiceNotFoundError();
  }

  async grant(actor: string, { userId, courseId, reason }: GrantDto) {
    const result = await this.work.run(async (tx) => {
      await this.superAdmin(actor, tx);
      const target = await this.users.accountState(tx, userId);
      const outcome = !target
        ? 'missing'
        : (await this.licenses.complimentary(
              tx,
              userId,
              courseId,
              actor,
              reason.trim(),
            ))
          ? 'success'
          : 'existing';
      if (outcome === 'success')
        await this.notices.activate(tx, userId, courseId);
      await this.repo.log(
        tx,
        actor,
        userId + ' · ' + courseId,
        StaffAction.GRANT,
        outcome,
      );
      return outcome;
    });
    if (result === 'missing') throw new ServiceNotFoundError();
  }

  async replace(actor: string, orderId: string) {
    const result = await this.work.run(async (tx) => {
      await this.me(actor, tx);
      const replaced = await this.licenses.replaceByOrder(tx, orderId);
      await this.repo.log(
        tx,
        actor,
        orderId,
        StaffAction.REPLACE,
        replaced ? 'success' : 'missing',
      );
      return replaced;
    });
    if (!result) throw new ServiceNotFoundError();
    return result;
  }
}
