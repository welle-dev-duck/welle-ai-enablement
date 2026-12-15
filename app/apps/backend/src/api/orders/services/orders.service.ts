import { COURSE_NOTICES } from '../../notices/notices.tokens.js';
import type { CourseNotices } from '../../notices/interfaces/course-notices.interface.js';
import { OrderStatus } from '../types/order.types.js';
import { ORGANIZATION_IDENTITIES } from '../../../auth/auth.tokens.js';
import type { OrganizationIdentities } from '../../../auth/interfaces/organization-identities.interface.js';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import type {
  OrderDto,
  SeatRequestsPageDto,
  TeamOrdersPageDto,
} from '../dtos/order.response.dto.js';
import { Inject, Injectable } from '@nestjs/common';
import type { OrganizationActor } from '../../../auth/types/organization-actor.types.js';
import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { randomUUIDv7 } from 'node:crypto';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { CATALOG_READS } from '../../catalog/catalog.tokens.js';
import type { CatalogReads } from '../../catalog/interfaces/catalog-reads.interface.js';
import {
  ServiceConflictError,
  ServiceForbiddenError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import type { CourseFulfillment } from '../../licensing/interfaces/course-fulfillment.interface.js';
import { COURSE_FULFILLMENT } from '../../licensing/licensing.tokens.js';
import { OrdersRepository } from '../repositories/orders.repository.js';
import type {
  CheckoutDto,
  RequestSeatsDto,
  TeamCheckoutDto,
} from '../dtos/checkout.request.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(COURSE_NOTICES) private readonly notices: CourseNotices,
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    private readonly orders: OrdersRepository,
    @Inject(CATALOG_READS) private readonly catalog: CatalogReads,
    @Inject(ORGANIZATION_IDENTITIES)
    private readonly teams: Pick<OrganizationIdentities, 'lockBilling'>,
    @Inject(COURSE_FULFILLMENT) private readonly licensing: CourseFulfillment,
  ) {}

  private async receipts(
    rows: Awaited<ReturnType<OrdersRepository['list']>>,
  ): Promise<OrderDto[]> {
    const slug = await this.catalog.slugs();
    return rows.map((row) => ({
      ...row,
      course: slug(row.course),
      total: row.total ?? row.quantity * row.unitPrice,
    }));
  }

  async list(buyer: string) {
    return this.receipts(await this.orders.list(buyer));
  }

  async receipt(buyer: string, requestId: string): Promise<OrderDto> {
    const rows = await this.orders.receipt(buyer, requestId.toLowerCase());
    if (!rows.length) throw new ServiceNotFoundError();
    return (await this.receipts(rows))[0];
  }
  async history(
    scope: { teamId: string } | { buyer: string },
    query: CursorPaginationRequestDto,
  ): Promise<TeamOrdersPageDto> {
    const page = await this.orders.history(scope, query);
    return {
      pagination: page.pagination,
      data: await this.receipts(page.data),
    };
  }

  async pending(
    teamId: string,
    query: CursorPaginationRequestDto,
  ): Promise<SeatRequestsPageDto> {
    const page = await this.orders.pending(teamId, query);
    const slug = await this.catalog.slugs();
    return {
      pagination: page.pagination,
      data: page.data.map((row) => ({ ...row, course: slug(row.course) })),
    };
  }

  async requestSeats(actor: OrganizationActor, input: RequestSeatsDto) {
    if (actor.organizationId !== input.teamId) throw new ServiceConflictError();
    await this.work.run(async (tx) => {
      const { id: course, version } = await this.catalog.summary(
        input.course,
        tx,
      );
      if (version !== input.catalogVersion) throw new ServiceConflictError();
      const request = await this.orders.requestSeats(tx, {
        id: randomUUIDv7(),
        course,
        requesterId: actor.userId,
        teamId: actor.organizationId,
        requestId: input.requestId.toLowerCase(),
        quantity: input.quantity,
      });
      if (request.course !== course || request.quantity !== input.quantity)
        throw new ServiceConflictError();
    });
  }

  async simulate(
    {
      id: buyerId,
      email: buyerEmail,
    }: Pick<UserSession['user'], 'id' | 'email'>,
    input: CheckoutDto | TeamCheckoutDto,
    billing?: { actor: OrganizationActor; sessionId: string },
  ) {
    const requestId = input.requestId.toLowerCase();
    const { course: slug, catalogVersion, outcome } = input;
    const team = 'teamId' in input ? input : null;
    const teamId = billing?.actor.organizationId ?? null;
    if ((team?.teamId ?? null) !== teamId) throw new ServiceConflictError();
    const seatRequestId = team?.seatRequestId?.toLowerCase() ?? null;
    const quantity = team?.quantity ?? 1;
    await this.work.run(async (tx) => {
      const checkReplay = async () => {
        const previous = await this.orders.retry(tx, buyerId, requestId);
        if (!previous) return false;
        if (
          previous.status !== outcome ||
          previous.seatRequestId !== seatRequestId ||
          previous.teamId !== teamId ||
          previous.quantity !== quantity ||
          (previous.catalogVersion === null
            ? previous.course !== (await this.catalog.summary(slug, tx)).id
            : previous.courseSlug !== slug ||
              previous.catalogVersion !== catalogVersion)
        )
          throw new ServiceConflictError();
        return true;
      };
      if (await checkReplay()) return;
      const {
        id: course,
        title: courseTitle,
        price: unitPrice,
        version,
      } = await this.catalog.summary(slug, tx);
      if (version !== catalogVersion) throw new ServiceConflictError();
      const identity = billing
        ? await this.teams.lockBilling(tx, billing.actor, billing.sessionId)
        : null;
      if (billing && !identity) throw new ServiceForbiddenError();
      const teamName = identity?.name ?? null;
      if (teamId && seatRequestId) {
        const request = await this.orders.getRequest(tx, teamId, seatRequestId);
        if (!request) throw new ServiceNotFoundError();
        if (request.course !== course || request.quantity !== quantity)
          throw new ServiceConflictError();
      }
      const id = randomUUIDv7();
      const fulfillmentId =
        outcome === OrderStatus.COMPLETED
          ? teamId
            ? id
            : randomUUIDv7()
          : null;
      const order = await this.orders.insert(tx, {
        id,
        buyerId,
        buyerEmail,
        requestId,
        teamId,
        teamName,
        seatRequestId,
        course,
        courseTitle,
        courseSlug: slug,
        status: outcome,
        catalogVersion,
        quantity,
        unitPrice,
        fulfillmentId,
        personalWorkspaceId: teamId
          ? null
          : await this.orders.ensurePersonalWorkspace(tx, buyerId),
      });
      if (!order) {
        if (!(await checkReplay())) throw new ServiceConflictError();
        return;
      }
      if (!fulfillmentId) return;
      await this.licensing.fulfill(tx, {
        orderId: order.id,
        buyer: buyerId,
        team: teamId,
        quantity,
        course,
        fulfillmentId,
      });
      await this.notices.send(tx, {
        recipient: buyerId,
        outcome: 'purchase:' + order.id,
        subject: 'Sikeres vásárlás',
        detail: [
          courseTitle,
          teamName,
          quantity + ' × ' + unitPrice + ' Ft (nettó)',
        ]
          .filter(Boolean)
          .join(' · '),
        href: '/orders?receipt=' + requestId,
      });
    });
  }
}
