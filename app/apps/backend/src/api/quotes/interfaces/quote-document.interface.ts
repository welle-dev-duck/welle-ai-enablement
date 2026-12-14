import type { QuoteDocument } from '../types/presentation.types.js';

export interface QuoteDocumentReader {
  getDocument(organizationId: string, id: string): Promise<QuoteDocument>;
}
