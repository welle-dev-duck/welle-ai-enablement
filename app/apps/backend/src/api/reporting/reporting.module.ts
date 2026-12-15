import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { AuthModule } from '../../auth/auth.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { LicensingModule } from '../licensing/licensing.module.js';
import { LearningModule } from '../learning/learning.module.js';
import { ReportingController } from './controllers/reporting.controller.js';
import { ReportingService } from './services/reporting.service.js';
@Module({
  imports: [
    AuthModule,
    DatabaseModule,
    CatalogModule,
    LicensingModule,
    LearningModule,
  ],
  controllers: [ReportingController],
  providers: [ReportingService],
})
export class ReportingModule {}
