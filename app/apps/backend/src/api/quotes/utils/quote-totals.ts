import { BadRequestException } from '@nestjs/common';
import { calculateQuoteTotals } from '../domain/quote-totals.js';
import { QuoteEditRejection } from '../types/quote-edit.types.js';
import type { QuoteTotalsLine } from '../types/quote.types.js';

export { positionNet } from '../domain/quote-totals.js';

export function quoteTotals(lines: QuoteTotalsLine[]) {
  const totals = calculateQuoteTotals(lines);
  if (!totals)
    throw new BadRequestException(QuoteEditRejection.TOTAL_PRECISION);
  return totals;
}
