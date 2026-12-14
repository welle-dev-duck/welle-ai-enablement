import type { PublicationEvidence } from './publication-evidence.types.js';
import type { DocumentLayout } from '../../brandings/types/branding.types.js';
import type { QuoteRecord } from './quote-record.types.js';
import type { CommercialLine } from './quote.types.js';

export type QuoteDocument = Pick<
  QuoteRecord,
  'id' | 'title' | 'language' | 'site' | 'recipient' | 'validUntil'
> & {
  lines: CommercialLine[];
};

export type OfferPresentation = Omit<PublicationEvidence, 'branding'> & {
  branding: PublicationEvidence['branding'] & { layout: DocumentLayout };
  logoDataUrl: string | null;
  draft: boolean;
};
export const OfferPdfLimits = { CONCURRENT: 2, LOGO_PIXELS: 20000000 } as const;
