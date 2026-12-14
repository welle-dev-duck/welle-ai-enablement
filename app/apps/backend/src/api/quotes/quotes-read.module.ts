import { Module } from '@nestjs/common';
import { QUOTE_PROJECT_READS } from './quotes.tokens.js';
import { QuoteProjectReadsRepository } from './repositories/quote-project-reads.repository.js';

@Module({
  providers: [
    QuoteProjectReadsRepository,
    { provide: QUOTE_PROJECT_READS, useExisting: QuoteProjectReadsRepository },
  ],
  exports: [QUOTE_PROJECT_READS],
})
export class QuotesReadModule {}
