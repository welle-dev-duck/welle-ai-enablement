import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import type { QuoteLine, QuoteStatus, Recipient } from './quote.types.js';

export const QuoteEditRejection = {
  POSITION_IDS: 'Use server-issued position identifiers.',
  TOTAL_PRECISION: 'The total exceeds supported precision.',
  INCOMPLETE_REVIEW:
    'Fill the required position fields before using the quote as a basis.',
} as const;
export type QuoteEditRejection =
  (typeof QuoteEditRejection)[keyof typeof QuoteEditRejection];

export type EditableQuote = {
  projectId: string | null;
  title: string;
  recipient: Recipient | null;
  description: string;
  site: string;
  notes: string;
  language: DocumentLanguage;
  lines: QuoteLine[];
};

export type QuotePositionEdit = Pick<
  QuoteLine,
  | 'id'
  | 'description'
  | 'specification'
  | 'quantity'
  | 'unit'
  | 'unitPrice'
  | 'vatRate'
  | 'confirmed'
  | 'internalNotes'
>;

export type QuoteEditPatch = Partial<
  Omit<EditableQuote, 'projectId' | 'lines'>
> & {
  lines?: QuotePositionEdit[];
  reviewed?: boolean;
};

export type QuoteEditChanges = Omit<EditableQuote, 'projectId'> & {
  reviewed: boolean;
  status: QuoteStatus;
};

export type QuoteEditDecision =
  | { ok: true; changes: QuoteEditChanges }
  | { ok: false; reason: QuoteEditRejection };

export type ProjectChangeLockInput = {
  projectId: string;
  version: number;
  sourceMayBeStandalone: boolean;
};
