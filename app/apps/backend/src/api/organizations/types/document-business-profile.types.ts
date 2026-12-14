import type { DocumentLanguage } from '../../../common/types/document-language.types.js';

export type DocumentBusinessProfile = {
  name: string;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  email: string;
  phone: string;
  preferredLanguage: DocumentLanguage;
  defaultVatRate: number;
};
