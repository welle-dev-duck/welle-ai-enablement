import type { SQL, SQLWrapper } from 'drizzle-orm';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { ProjectRecord } from '../types/project-record.types.js';

export interface ProjectReads {
  hasCustomerLinks(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ): Promise<boolean>;
  matchesArchive(
    organizationId: string,
    projectId: SQLWrapper,
    archived: boolean,
  ): SQL;
  summaries(
    organizationId: string,
    ids: string[],
  ): Promise<Pick<ProjectRecord, 'id' | 'name' | 'archived'>[]>;
}
