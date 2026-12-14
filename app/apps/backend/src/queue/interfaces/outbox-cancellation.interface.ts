import type { AppTransaction } from '../../database/types/database.types.js';

export interface OutboxCancellation {
  remove(tx: AppTransaction, ids: string[]): Promise<void>;
}
