export const StoragePurpose = {
  QUOTE_DOCUMENT: 'quote-document',
  QUOTE_EXPORT: 'quote-export',
  BRANDING_LOGO: 'branding-logo',
  SHOW_BANNER: 'show-banner',
} as const;

export type StoragePurpose =
  (typeof StoragePurpose)[keyof typeof StoragePurpose];
