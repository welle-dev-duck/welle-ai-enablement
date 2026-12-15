import { NoticesModule } from '../notices/notices.module.js';
import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { AuthModule } from '../../auth/auth.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { LicensingModule } from '../licensing/licensing.module.js';
import { OrdersModule } from '../orders/orders.module.js';
import { StaffController } from './controllers/staff.controller.js';
import { StaffService } from './services/staff.service.js';
import { StaffRepository } from './repositories/staff.repository.js';
@Module({
  imports: [
    NoticesModule,
    AuthModule,
    DatabaseModule,
    CatalogModule,
    LicensingModule,
    OrdersModule,
  ],
  controllers: [StaffController],
  providers: [StaffService, StaffRepository],
})
export class StaffModule {}
