import { DatabaseModule } from '../../database/database.module.js';
import { BrandingsRepository } from './repositories/brandings.repository.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { CacheModule } from '../../cache/cache.module.js';
import { StorageModule } from '../../storage/storage.module.js';
import { DOCUMENT_BRANDING } from './brandings.tokens.js';
import { BrandingsController } from './controllers/brandings.controller.js';
import { BrandingsService } from './services/brandings.service.js';

@Module({
  imports: [DatabaseModule, AuthModule, StorageModule, CacheModule],
  controllers: [BrandingsController],
  providers: [
    BrandingsRepository,
    BrandingsService,
    { provide: DOCUMENT_BRANDING, useExisting: BrandingsService },
  ],
  exports: [DOCUMENT_BRANDING],
})
export class BrandingsModule {}
