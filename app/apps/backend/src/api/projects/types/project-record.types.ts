import type { project } from '../models/project.schema.js';
import type { CustomerRecord } from '../../customers/types/customer-record.types.js';
export type ProjectRecord = typeof project.$inferSelect;
export type ProjectReference = Pick<ProjectRecord, 'id' | 'name' | 'archived'>;
export type ProjectView = ProjectRecord & {
  customers: CustomerRecord[];
  quoteCount: number;
};
