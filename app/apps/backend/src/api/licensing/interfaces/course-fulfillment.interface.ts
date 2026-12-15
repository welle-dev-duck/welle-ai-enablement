import type { AppTransaction } from '../../../database/types/database.types.js';
import type { Fulfillment } from '../types/fulfillment.types.js';
export interface CourseFulfillment {
  fulfill(tx: AppTransaction, terms: Fulfillment): Promise<void>;
}
