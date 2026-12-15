import { Module } from '@nestjs/common';
import { CatalogController } from './controllers/catalog.controller.js';
import { CatalogService } from './services/catalog.service.js';
import { PilotGuard } from './guards/pilot.guard.js';

@Module({
  controllers: [CatalogController],
  providers: [PilotGuard, CatalogService],
  exports: [PilotGuard, CatalogService],
})
export class CatalogModule {}
