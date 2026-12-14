import type { AppTransaction } from '../types/database.types.js';

export interface UnitOfWork {
  run<T>(operation: (transaction: AppTransaction) => Promise<T>): Promise<T>;
}
