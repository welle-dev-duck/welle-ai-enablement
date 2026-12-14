import type { SQL } from 'drizzle-orm';
import type { AppTransaction } from '../../database/types/database.types.js';

export interface AuthAccess {
  lockUser(tx: AppTransaction, userId: string): Promise<void>;
  hasMembership(organizationId: string, userId: string): Promise<boolean>;
  memberUserId(
    organizationId: string,
    memberId: string,
  ): Promise<string | undefined>;
  memberActivity(organizationId: string, userId: string): SQL;
}
