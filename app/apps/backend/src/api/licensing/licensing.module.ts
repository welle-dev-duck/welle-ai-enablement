import { NoticesModule } from '../notices/notices.module.js';
import { COURSE_FULFILLMENT, COURSE_LICENSES } from './licensing.tokens.js';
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
  imports: [NoticesModule, AuthModule, DatabaseModule, CatalogModule],
  providers: [
    LicensingRepository,
    LicensingService,
    { provide: COURSE_LICENSES, useExisting: LicensingRepository },
    { provide: COURSE_FULFILLMENT, useExisting: LicensingService },
  ],
  controllers: [LicensingController, BatchesController],
  exports: [COURSE_FULFILLMENT, COURSE_LICENSES],
})
export class LicensingModule {}
