import type { SQL } from 'drizzle-orm';
import type { AppTransaction } from '../../database/types/database.types.js';

export interface AuthAccess {
  invitedRecipient(
    tx: AppTransaction,
    email: string,
  ): Promise<string | undefined>;
  noticeEmail(tx: AppTransaction, id: string): Promise<string | undefined>;
  accountState(
    tx: AppTransaction,
    id: string,
  ): Promise<{ banned: boolean | null } | undefined>;
  suspend(tx: AppTransaction, id: string, banned: boolean): Promise<void>;
  supportAccount(email: string): Promise<
    | {
        id: string;
        email: string;
        banned: boolean | null;
        teams: { id: string; name: string; role: string }[];
      }
    | undefined
  >;
  currentMembers(
    tx: AppTransaction,
    teamId: string,
  ): Promise<{ userId: string; email: string; joined: Date }[]>;
  lockUser(tx: AppTransaction, userId: string): Promise<void>;
  hasMembership(organizationId: string, userId: string): Promise<boolean>;
  memberUserId(
    organizationId: string,
    memberId: string,
  ): Promise<string | undefined>;
  memberActivity(organizationId: string, userId: string): SQL;
}
