import type { quote } from '../models/quote.schema.js';
import type { ProjectReference } from '../../projects/types/project-record.types.js';
export type QuoteRecord = typeof quote.$inferSelect;
export type QuoteInsert = typeof quote.$inferInsert;
export type QuoteChanges = Partial<
  Omit<QuoteInsert, 'id' | 'organizationId' | 'createdAt'>
>;
export type QuoteView = QuoteRecord & {
  project?: ProjectReference | null;
};
