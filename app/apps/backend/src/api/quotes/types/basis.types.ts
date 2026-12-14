import type { QuoteLine } from '../../quotes/types/quote.types.js';
export type BasisEvidence = {
  id: string;
  title: string;
  version: number;
  lines: QuoteLine[];
};
