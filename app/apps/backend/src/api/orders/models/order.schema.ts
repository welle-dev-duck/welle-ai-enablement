import { OrderStatus } from '../types/order.types.js';
import {
  bigint,
  index,
  check,
  pgTable,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { organization, user } from '../../../auth/models/auth.schema.js';
import { catalogCourse } from '../../catalog/models/catalog.schema.js';

// A learner has at most one private workspace. Its key is the owner's UUIDv7.
export const personalWorkspace = pgTable('personal_workspace', {
  ownerId: text('owner_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
});

export const seatRequest = pgTable(
  'course_seat_request',
  {
    id: text('id').primaryKey(),
    teamId: text('team_id')
      .notNull()
      .references(() => organization.id, { onDelete: 'cascade' }),
    requesterId: text('requester_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    requestId: text('request_id').notNull(),
    course: text('course')
      .notNull()
      .references(() => catalogCourse.id),
    quantity: integer('quantity').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex('seat_request_retry').on(t.teamId, t.requesterId, t.requestId),
    index('seat_request_team').on(t.teamId, t.id),
  ],
);

export const courseOrder = pgTable(
  'course_order',
  {
    id: text('id').primaryKey(),
    buyerId: text('buyer_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    requestId: text('request_id').notNull(),
    buyerEmail: text('buyer_email'),
    teamName: text('team_name'),
    courseTitle: text('course_title'),
    courseSlug: text('course_slug'),
    catalogVersion: integer('catalog_version'),
    status: text('status')
      .$type<OrderStatus>()
      .notNull()
      .default(OrderStatus.COMPLETED),
    fulfillmentId: text('fulfillment_id'),
    seatRequestId: text('seat_request_id').references(() => seatRequest.id, {
      onDelete: 'set null',
    }),
    total: bigint('total', { mode: 'number' }).generatedAlwaysAs(
      sql`"unit_price"::bigint * "quantity"`,
    ),
    personalWorkspaceId: text('personal_workspace_id').references(
      () => personalWorkspace.ownerId,
      { onDelete: 'set null' },
    ),
    teamId: text('team_id').references(() => organization.id, {
      onDelete: 'set null',
    }),
    course: text('course')
      .notNull()
      .references(() => catalogCourse.id),
    quantity: integer('quantity').notNull(),
    unitPrice: integer('unit_price').notNull(),
    currency: text('currency').notNull().default('HUF'),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex('course_order_retry').on(t.buyerId, t.requestId),
    index('course_order_team').on(t.teamId, t.id),
    uniqueIndex('seat_request_filled_once')
      .on(t.seatRequestId)
      .where(sql`status = 'completed'`),
    check(
      'personal_order_owner',
      sql`${t.personalWorkspaceId} IS NULL OR (${t.personalWorkspaceId} = ${t.buyerId} AND ${t.teamId} IS NULL AND ${t.quantity} = 1)`,
    ),
  ],
);
