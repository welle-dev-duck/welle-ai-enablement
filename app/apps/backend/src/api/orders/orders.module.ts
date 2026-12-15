import { NoticesModule } from '../notices/notices.module.js';
import { ORDER_READS } from './orders.tokens.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { LicensingModule } from '../licensing/licensing.module.js';
import { OrdersController } from './controllers/orders.controller.js';
import { OrdersRepository } from './repositories/orders.repository.js';
import { OrdersService } from './services/orders.service.js';
@Module({
  imports: [
    NoticesModule,
    AuthModule,
    DatabaseModule,
    CatalogModule,
    LicensingModule,
  ],
  exports: [ORDER_READS],
  providers: [
    { provide: ORDER_READS, useExisting: OrdersRepository },
    OrdersRepository,
    OrdersService,
  ],
  controllers: [OrdersController],
})
export class OrdersModule {}
