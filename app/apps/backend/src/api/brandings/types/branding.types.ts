import type { organizationBranding } from '../models/organization-branding.schema.js';

export const DocumentLayout = {
  CLASSIC: 'classic',
  STUDIO: 'studio',
  BLUEPRINT: 'blueprint',
  EDITORIAL: 'editorial',
} as const;
export type DocumentLayout =
  (typeof DocumentLayout)[keyof typeof DocumentLayout];

// Matches the application's light primary, accent and foreground colors.
export const BrandingDefaults = {
  documentLayout: DocumentLayout.CLASSIC,
  primaryColor: '#254df1',
  accentColor: '#dce7ff',
  textColor: '#101522',
  companyDetails: '',
  footerText: '',
  documentLocale: 'hu',
  defaultTerms: '',
  defaultVatRate: null,
} as const;

export const BrandingCache = {
  KEY_PREFIX: 'welle:organization-branding:v6',
  TTL_MS: 24 * 60 * 60 * 1_000,
} as const;

export type Branding = Pick<
  typeof organizationBranding.$inferSelect,
  | 'documentLayout'
  | 'primaryColor'
  | 'accentColor'
  | 'textColor'
  | 'companyDetails'
  | 'footerText'
  | 'logoKey'
  | 'documentLocale'
  | 'defaultVatRate'
  | 'defaultTerms'
>;

export type BrandingView = Omit<Branding, 'logoKey'> & {
  logoUrl: string | null;
  logoUrlExpiresAt: Date | null;
};

export type DocumentBranding = Pick<
  Branding,
  | 'documentLayout'
  | 'primaryColor'
  | 'accentColor'
  | 'textColor'
  | 'companyDetails'
  | 'footerText'
  | 'defaultTerms'
> & {
  logoDataUrl: string | null;
};

export type BrandingChanges = Partial<
  Omit<
    typeof import('../models/organization-branding.schema.js').organizationBranding.$inferInsert,
    'id' | 'organizationId'
  >
>;
