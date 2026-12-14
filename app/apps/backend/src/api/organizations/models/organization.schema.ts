import { integer, numeric, pgTable, text } from 'drizzle-orm/pg-core';
import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import { organization } from '../../../auth/models/auth.schema.js';

export const organizationProfile = pgTable('organization_profile', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id')
    .notNull()
    .unique()
    .references(() => organization.id, { onDelete: 'cascade' }),
  address: text('address').notNull().default(''),
  postalCode: text('postal_code').notNull().default(''),
  city: text('city').notNull().default(''),
  email: text('email').notNull().default(''),
  phone: text('phone').notNull().default(''),
  preferredLanguage: text('preferred_language')
    .$type<DocumentLanguage>()
    .notNull()
    .default('de'),
  defaultVatRate: numeric('default_vat_rate', {
    precision: 5,
    scale: 2,
    mode: 'number',
  })
    .notNull()
    .default(19),
  version: integer('version').notNull().default(1),
});
