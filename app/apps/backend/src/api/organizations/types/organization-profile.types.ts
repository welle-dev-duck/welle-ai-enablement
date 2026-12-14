import type { organizationProfile } from '../models/organization.schema.js';
export type OrganizationProfileChanges = Partial<
  Omit<typeof organizationProfile.$inferInsert, 'id' | 'organizationId'>
>;
