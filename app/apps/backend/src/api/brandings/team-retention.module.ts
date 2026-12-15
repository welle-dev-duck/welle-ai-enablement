import { Module } from '@nestjs/common';
import { retainBrandings } from './repositories/team-retention.repository.js';
import { BRANDINGS_RETENTION } from './team-retention.tokens.js';

@Module({
  providers: [{ provide: BRANDINGS_RETENTION, useValue: retainBrandings }],
  exports: [BRANDINGS_RETENTION],
})
export class BrandingsRetentionModule {}
