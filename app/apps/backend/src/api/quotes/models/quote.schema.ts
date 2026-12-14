import {
  boolean,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { PublicationEvidence } from '../types/publication-evidence.types.js';
import type { DecisionOutcome } from '../types/publication.types.js';
import type { BasisEvidence } from '../types/basis.types.js';
import type {
  QuoteLine,
  QuoteStatus,
  Recipient,
} from '../types/quote.types.js';
import type { DocumentLanguage } from '../../../common/types/document-language.types.js';
import { organization } from '../../../auth/models/auth.schema.js';
import { customer } from '../../customers/models/customer.schema.js';
import { project } from '../../projects/models/project.schema.js';

export const quote = pgTable(
  'quote',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    title: text('title').notNull().default(''),
    description: text('description').notNull().default(''),
    site: text('site').notNull().default(''),
    notes: text('notes').notNull().default(''),
    language: text('language')
      .$type<DocumentLanguage>()
      .notNull()
      .default('de'),
    status: text('status').$type<QuoteStatus>().notNull().default('draft'),
    projectId: text('project_id'),
    customerId: text('customer_id'),
    recipient: jsonb('recipient').$type<Recipient>(),
    lines: jsonb('lines').$type<QuoteLine[]>().notNull().default([]),
    basis: jsonb('basis').$type<BasisEvidence>(),
    reviewed: boolean('reviewed').notNull().default(false),
    version: integer('version').notNull().default(1),
    activePublicationId: text('active_publication_id'),
    validUntil: timestamp('valid_until', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('quote_org_id_unique').on(t.organizationId, t.id),
    index('quote_org_updated_idx').on(t.organizationId, t.updatedAt),
    index('quote_org_customer_idx').on(t.organizationId, t.customerId),

    foreignKey({
      columns: [t.organizationId, t.projectId],
      foreignColumns: [project.organizationId, project.id],
    }).onDelete('cascade'),
    // The migration restricts SET NULL to customer_id, preserving organization_id.
    foreignKey({
      columns: [t.organizationId, t.customerId],
      foreignColumns: [customer.organizationId, customer.id],
    }).onDelete('set null'),
  ],
);

export const publication = pgTable(
  'publication',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    quoteId: text('quote_id').notNull(),
    version: integer('version').notNull(),
    fingerprint: text('fingerprint').notNull(),
    evidence: jsonb('evidence').$type<PublicationEvidence>().notNull(),
    pdf: text('pdf').notNull(),
    logoData: text('logo_data'),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
    supersededAt: timestamp('superseded_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    decision: text('decision').$type<DecisionOutcome>(),
    signerName: text('signer_name'),
    decisionReason: text('decision_reason'),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    decisionId: text('decision_id'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('publication_quote_version_unique').on(t.quoteId, t.version),
    foreignKey({
      columns: [t.organizationId, t.quoteId],
      foreignColumns: [quote.organizationId, quote.id],
    }).onDelete('cascade'),
  ],
);
