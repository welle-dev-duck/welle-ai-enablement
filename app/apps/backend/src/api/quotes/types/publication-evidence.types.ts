import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import type { DocumentLayout } from '../../brandings/types/branding.types.js';
import type {
  CommercialLine,
  Recipient,
} from './quote.types.js';
export type PublicationEvidence = {
  title: string;
  reference: string;
  language: DocumentLanguage;
  recipient: Recipient;
  lines: CommercialLine[];
  net: number;
  tax: number;
  gross: number;
  business: {
    name: string;
    address: string;
    postalCode: string;
    city: string;
    country: string;
    email: string;
    phone: string;
  };
  branding: {
    layout?: DocumentLayout;
    primaryColor: string;
    accentColor: string;
    textColor: string;
    footer: string;
    terms: string;
    companyDetails: string;
  };
  site: string;
  issuedAt: string;
  validUntil: string | null;
};
