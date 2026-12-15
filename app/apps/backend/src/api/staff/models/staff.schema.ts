import { text, uuid, timestamp, pgTable } from 'drizzle-orm/pg-core';
import { user } from '../../../auth/models/auth.schema.js';
import type { StaffRole, StaffAction } from '../types/staff.types.js';
export const staffPermission = pgTable('staff_permission', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['support', 'super'] })
    .$type<StaffRole>()
    .notNull(),
});
export const staffAudit = pgTable('staff_audit', {
  id: uuid('id').primaryKey(),
  actor: text('actor').notNull(),
  target: text('target').notNull(),
  action: text('action').$type<StaffAction>().notNull(),
  outcome: text('outcome').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});
