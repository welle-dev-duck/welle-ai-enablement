import type { SQL } from 'drizzle-orm';
import type { AppTransaction } from '../../../database/types/database.types.js';

export interface QuoteProjectReads {
  counts(
    organizationId: string,
    ids: string[],
    tx?: AppTransaction,
  ): Promise<{ projectId: string | null; value: number }[]>;
  deletionImpact(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ): Promise<{
    quotes: { id: string; projectId: string | null }[];
    links: { projectId: string | null; value: number }[];
  }>;
  activityTargets(organizationId: string): SQL;
  ownedIds(organizationId: string, ids: string[]): SQL;
}
