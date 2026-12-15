import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'node:crypto';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { CatalogService } from '../../catalog/services/catalog.service.js';
import { LicensingService } from '../../licensing/services/licensing.service.js';
import { OrdersRepository } from '../repositories/orders.repository.js';
import type { CheckoutDto } from '../dtos/checkout.request.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    private readonly orders: OrdersRepository,
    private readonly catalog: CatalogService,
    private readonly licensing: LicensingService,
  ) {}

  list(buyer: string) {
    return this.orders.list(buyer);
  }

  async simulate(
    buyerId: string,
    { course, requestId }: CheckoutDto,
    teamId: string | null = null,
    quantity = 1,
  ) {
    const unitPrice = this.catalog.summary(course).price;
    await this.work.run(async (tx) => {
      const order = await this.orders.insert(tx, {
        id: randomUUIDv7(),
        buyerId,
        requestId,
        teamId,
        course,
        quantity,
        unitPrice,
      });
      if (!order) {
        const original = await this.orders.retry(tx, buyerId, requestId);
        if (
          original.teamId !== teamId ||
          original.quantity !== quantity ||
          original.course !== course
        )
          throw new ConflictException();
        return;
      }
      await this.licensing.fulfill(
        tx,
        order.id,
        buyerId,
        teamId,
        quantity,
        course,
      );
    });
  }
}
