import type { SQL } from 'drizzle-orm';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type { CustomerRecord } from '../types/customer-record.types.js';

export interface CustomerReads {
  matchingNames(organizationId: string, search: string): SQL;
  listByIds(
    organizationId: string,
    ids: string[],
    tx?: AppTransaction,
  ): Promise<CustomerRecord[]>;
  lockByIds(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
  ): Promise<CustomerRecord[]>;
}
