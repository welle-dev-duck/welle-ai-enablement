import type { DocumentBusinessProfile } from '../types/document-business-profile.types.js';

export interface DocumentBusinessProfileReader {
  get(organizationId: string): Promise<DocumentBusinessProfile>;
}
