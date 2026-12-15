import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { AuthPersistenceModule } from '../../auth/auth-persistence.module.js';
import { NotificationsModule } from '../../notifications/notifications.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { NoticesController } from './controllers/notices.controller.js';
import { NoticesService } from './services/notices.service.js';
import { NoticesRepository } from './repositories/notices.repository.js';
import { COURSE_NOTICES } from './notices.tokens.js';
@Module({
  imports: [
    AuthPersistenceModule,
    NotificationsModule,
    DatabaseModule,
    CatalogModule,
  ],
  providers: [
    NoticesRepository,
    NoticesService,
    { provide: COURSE_NOTICES, useExisting: NoticesService },
  ],
  controllers: [NoticesController],
  exports: [COURSE_NOTICES],
})
export class NoticesModule {}
