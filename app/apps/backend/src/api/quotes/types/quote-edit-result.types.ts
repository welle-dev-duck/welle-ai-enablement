import type { QuoteEditDecision } from './quote-edit.types.js';
import type { QuoteRecord } from './quote-record.types.js';

export type QuoteEditResult =
  { ok: true; quote: QuoteRecord } | Extract<QuoteEditDecision, { ok: false }>;
