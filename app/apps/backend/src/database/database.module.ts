import { Module } from '@nestjs/common';
import { CursorPaginationService } from '../common/pagination/cursor-pagination.service.js';
import { UNIT_OF_WORK } from './database.tokens.js';
import { DrizzleUnitOfWork } from './repositories/drizzle-unit-of-work.js';

@Module({
  providers: [
    CursorPaginationService,
    { provide: UNIT_OF_WORK, useClass: DrizzleUnitOfWork },
  ],
  exports: [UNIT_OF_WORK, CursorPaginationService],
})
export class DatabaseModule {}
