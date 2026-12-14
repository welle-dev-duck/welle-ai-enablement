import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import type { AppTransaction } from '../../../database/types/database.types.js';

export interface OrganizationQuoteDefaults {
  get(
    organizationId: string,
  ): Promise<{ preferredLanguage: DocumentLanguage; defaultVatRate: number }>;
  preferredLanguageForNewQuote(
    tx: AppTransaction,
    organizationId: string,
  ): Promise<DocumentLanguage>;
}
