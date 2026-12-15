import { Module } from '@nestjs/common';
import { retainQuotes } from './repositories/team-retention.repository.js';
import { QUOTES_RETENTION } from './team-retention.tokens.js';

@Module({
  providers: [{ provide: QUOTES_RETENTION, useValue: retainQuotes }],
  exports: [QUOTES_RETENTION],
})
export class QuotesRetentionModule {}
