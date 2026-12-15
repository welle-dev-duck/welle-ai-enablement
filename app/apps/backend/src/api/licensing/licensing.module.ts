import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { DatabaseModule } from '../../database/database.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import {
  LicensingController,
  BatchesController,
} from './controllers/licensing.controller.js';
import { LicensingRepository } from './repositories/licensing.repository.js';
import { LicensingService } from './services/licensing.service.js';
@Module({
  imports: [AuthModule, DatabaseModule, CatalogModule],
  providers: [LicensingRepository, LicensingService],
  controllers: [LicensingController, BatchesController],
  exports: [LicensingService],
})
export class LicensingModule {}
