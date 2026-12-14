import type { customer } from '../models/customer.schema.js';
export type CustomerRecord = typeof customer.$inferSelect;
