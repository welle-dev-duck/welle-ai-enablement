import type { AppTransaction } from '../../database/types/database.types.js';
export type TeamRetentionCheck = (
  tx: AppTransaction,
  teamId: string,
) => Promise<boolean>;
