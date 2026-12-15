import { CATALOG_READS, CATALOG_PUBLICATION } from './catalog.tokens.js';
import { CatalogRepository } from './repositories/catalog.repository.js';
import { Module } from '@nestjs/common';
import { CatalogController } from './controllers/catalog.controller.js';
import { CatalogService } from './services/catalog.service.js';
import { PilotGuard } from './guards/pilot.guard.js';

@Module({
  controllers: [CatalogController],
  providers: [
    CatalogRepository,
    PilotGuard,
    { provide: CATALOG_PUBLICATION, useExisting: CatalogRepository },
    CatalogService,
    { provide: CATALOG_READS, useExisting: CatalogRepository },
  ],
  exports: [PilotGuard, CATALOG_READS, CATALOG_PUBLICATION],
})
export class CatalogModule {}
