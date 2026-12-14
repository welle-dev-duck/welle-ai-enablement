import { sql } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type { CustomerType } from '../types/customer.types.js';
import { organization } from '../../../auth/models/auth.schema.js';

export const customer = pgTable(
  'customer',
  {
    id: text('id').primaryKey(),
    organizationId: text('organization_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    email: text('email').notNull().default(''),
    phone: text('phone').notNull().default(''),
    address: text('address').notNull().default(''),
    type: text('type').$type<CustomerType>().notNull().default('person'),
    vatId: text('vat_id').notNull().default(''),
    normalizedName: text('normalized_name').generatedAlwaysAs(
      sql`lower(btrim(name))`,
    ),
    normalizedPhone: text('normalized_phone').generatedAlwaysAs(
      sql`nullif(regexp_replace(phone, '[^0-9]', '', 'g'), '')`,
    ),
    archived: boolean('archived').notNull().default(false),
    version: integer('version').notNull().default(1),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('customer_identity_unique').on(
      t.organizationId,
      t.normalizedName,
      t.normalizedPhone,
    ),
    uniqueIndex('customer_org_id_unique').on(t.organizationId, t.id),
    index('customer_name_trgm_idx').using('gin', t.name.op('gin_trgm_ops')),
  ],
);
