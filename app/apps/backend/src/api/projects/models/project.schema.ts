import {
  boolean,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type {
  AuditActorKind,
  ProjectAuditAction,
} from '../types/project-audit.types.js';
import { organization } from '../../../auth/models/auth.schema.js';
import { customer } from '../../customers/models/customer.schema.js';

export const project = pgTable(
  'project',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    site: text('site').notNull().default(''),
    archived: boolean('archived').notNull().default(false),
    version: integer('version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('project_org_id_unique').on(t.organizationId, t.id),
    index('project_name_trgm_idx').using('gin', t.name.op('gin_trgm_ops')),
  ],
);

export const projectCustomer = pgTable(
  'project_customer',
  {
    organizationId: text('organization_id').notNull(),
    projectId: text('project_id').notNull(),
    customerId: text('customer_id').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.organizationId, t.projectId, t.customerId] }),
    index('project_customer_customer_idx').on(t.organizationId, t.customerId),
    foreignKey({
      columns: [t.organizationId, t.projectId],
      foreignColumns: [project.organizationId, project.id],
    }).onDelete('cascade'),
    foreignKey({
      columns: [t.organizationId, t.customerId],
      foreignColumns: [customer.organizationId, customer.id],
    }).onDelete('cascade'),
  ],
);

export const projectAudit = pgTable(
  'project_audit',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id').notNull(),
    userId: text('user_id'),
    projectId: text('project_id'),
    quoteId: text('quote_id'),
    publicationId: text('publication_id'),
    actorKind: text('actor_kind').$type<AuditActorKind>().notNull(),
    action: text('action').$type<ProjectAuditAction>().notNull(),
    metadata: jsonb('metadata')
      .$type<Record<string, string | number | boolean | null>>()
      .notNull()
      .default({}),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('project_audit_org_time_idx').on(t.organizationId, t.createdAt),
    index('project_audit_org_id_idx').on(t.organizationId, t.id),
    index('project_audit_project_id_idx').on(
      t.organizationId,
      t.projectId,
      t.id,
    ),
    index('project_audit_user_id_idx').on(t.organizationId, t.userId, t.id),
    index('project_audit_project_idx').on(t.organizationId, t.projectId),
    index('project_audit_quote_idx').on(t.organizationId, t.quoteId),
  ],
);
