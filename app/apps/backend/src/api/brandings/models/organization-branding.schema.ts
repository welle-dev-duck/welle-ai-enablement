import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
import {
  BrandingDefaults,
  type DocumentLayout,
} from '../types/branding.types.js';
import type { Locale } from '../../../common/types/locale.types.js';
import { organization } from '../../../auth/models/auth.schema.js';

export const organizationBranding = pgTable('organization_branding', {
  id: text('id').primaryKey(),
  organizationId: text('organization_id')
    .notNull()
    .unique()
    .references(() => organization.id, { onDelete: 'cascade' }),
  documentLayout: text('document_layout')
    .$type<DocumentLayout>()
    .notNull()
    .default(BrandingDefaults.documentLayout),
  primaryColor: text('primary_color')
    .notNull()
    .default(BrandingDefaults.primaryColor),
  accentColor: text('accent_color')
    .notNull()
    .default(BrandingDefaults.accentColor),
  textColor: text('text_color').notNull().default(BrandingDefaults.textColor),
  companyDetails: text('company_details').notNull().default(''),
  footerText: text('footer_text').notNull().default(''),
  documentLocale: text('document_locale')
    .$type<Locale>()
    .notNull()
    .default('hu'),
  defaultVatRate: integer('default_vat_rate'),
  defaultTerms: text('default_terms').notNull().default(''),
  logoKey: text('logo_key'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});
