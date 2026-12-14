import type { DocumentBranding } from '../types/branding.types.js';

export interface DocumentBrandingReader {
  documentBranding(
    organizationId: string,
    logoIntentId?: string | null,
  ): Promise<DocumentBranding>;
}
