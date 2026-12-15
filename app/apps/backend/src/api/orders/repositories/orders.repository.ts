import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import { CursorPaginationService } from '../../../common/pagination/cursor-pagination.service.js';
import { OrderStatus } from '../types/order.types.js';
import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, gt, lt, count, notExists } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import {
  courseOrder as order,
  personalWorkspace,
  seatRequest as seats,
} from '../models/order.schema.js';

const receiptFields = {
  id: order.id,
  requestId: order.requestId,
  buyerEmail: order.buyerEmail,
  teamName: order.teamName,
  courseTitle: order.courseTitle,
  status: order.status,
  fulfillmentId: order.fulfillmentId,
  total: order.total,
  personalWorkspaceId: order.personalWorkspaceId,
  course: order.course,
  quantity: order.quantity,
  unitPrice: order.unitPrice,
  currency: order.currency,
  createdAt: order.createdAt,
};

@Injectable()
export class OrdersRepository {
  constructor(
    @InjectDrizzle() private readonly db: AppDatabase,
    private readonly pagination: CursorPaginationService,
  ) {}

  async ensurePersonalWorkspace(tx: AppTransaction, ownerId: string) {
    await tx
      .insert(personalWorkspace)
      .values({ ownerId })
      .onConflictDoNothing();
    return ownerId;
  }

  async insert(tx: AppTransaction, input: typeof order.$inferInsert) {
    const [created] = await tx
      .insert(order)
      .values(input)
      .onConflictDoNothing()
      .returning();
    return created;
  }

  async retry(tx: AppTransaction, buyer: string, request: string) {
    const [row] = await tx
      .select()
      .from(order)
      .where(and(eq(order.buyerId, buyer), eq(order.requestId, request)));
    return row;
  }

  list(buyer: string) {
    return repositoryQuery(
      this.db
        .select(receiptFields)
        .from(order)
        .where(eq(order.buyerId, buyer))
        .orderBy(desc(order.createdAt)),
    );
  }

  async receipt(buyer: string, requestId: string) {
    return repositoryQuery(
      this.db
        .select(receiptFields)
        .from(order)
        .where(and(eq(order.buyerId, buyer), eq(order.requestId, requestId)))
        .limit(1),
    );
  }

  async history(
    scopeBy: { teamId: string } | { buyer: string },
    query: CursorPaginationRequestDto,
  ) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const scope =
      'teamId' in scopeBy
        ? eq(order.teamId, scopeBy.teamId)
        : eq(order.buyerId, scopeBy.buyer);
    const rows = await repositoryQuery(
      this.db
        .select(receiptFields)
        .from(order)
        .where(
          and(
            scope,
            anchor ? (backwards ? gt : lt)(order.id, anchor) : undefined,
          ),
        )
        .orderBy((backwards ? asc : desc)(order.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ value: count() }).from(order).where(scope),
    );
    return this.pagination.createResponse(rows, window, total.value);
  }

  async pending(teamId: string, query: CursorPaginationRequestDto) {
    const window = this.pagination.window(query);
    const { anchor, backwards, limit } = window;
    const scope = and(
      eq(seats.teamId, teamId),
      notExists(
        this.db
          .select({ id: order.id })
          .from(order)
          .where(
            and(
              eq(order.teamId, teamId),
              eq(order.seatRequestId, seats.id),
              eq(order.status, OrderStatus.COMPLETED),
            ),
          ),
      ),
    );
    const rows = await repositoryQuery(
      this.db
        .select({
          id: seats.id,
          course: seats.course,
          quantity: seats.quantity,
          createdAt: seats.createdAt,
        })
        .from(seats)
        .where(
          and(
            scope,
            anchor ? (backwards ? gt : lt)(seats.id, anchor) : undefined,
          ),
        )
        .orderBy((backwards ? asc : desc)(seats.id))
        .limit(limit + 1),
    );
    const [total] = await repositoryQuery(
      this.db.select({ value: count() }).from(seats).where(scope),
    );
    return this.pagination.createResponse(rows, window, total.value);
  }

  async requestSeats(
    tx: AppTransaction,
    input: typeof seats.$inferInsert & { requesterId: string },
  ) {
    await tx.insert(seats).values(input).onConflictDoNothing();
    const [existing] = await tx
      .select()
      .from(seats)
      .where(
        and(
          eq(seats.teamId, input.teamId),
          eq(seats.requesterId, input.requesterId),
          eq(seats.requestId, input.requestId),
        ),
      );
    return existing;
  }

  async getRequest(tx: AppTransaction, teamId: string, id: string) {
    const [request] = await tx
      .select()
      .from(seats)
      .where(and(eq(seats.teamId, teamId), eq(seats.id, id)))
      .for('update');
    return request;
  }
}
