import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, desc, eq } from 'drizzle-orm';
import type {
  AppDatabase,
  AppTransaction,
} from '../../../database/types/database.types.js';
import { repositoryQuery } from '../../../database/utils/repository-query.js';
import { courseOrder as order } from '../models/order.schema.js';

@Injectable()
export class OrdersRepository {
  constructor(@InjectDrizzle() private readonly db: AppDatabase) {}

  async insert(tx: AppTransaction, input: typeof order.$inferInsert) {
    const [created] = await tx
      .insert(order)
      .values(input)
      .onConflictDoNothing({ target: [order.buyerId, order.requestId] })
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
        .select({
          id: order.id,
          course: order.course,
          quantity: order.quantity,
          unitPrice: order.unitPrice,
          currency: order.currency,
          createdAt: order.createdAt,
        })
        .from(order)
        .where(eq(order.buyerId, buyer))
        .orderBy(desc(order.createdAt)),
    );
  }
}
