import type { AppTransaction } from '../../../database/types/database.types.js';
import type { CustomerInputDto } from '../dtos/customer.request.dto.js';
import type { CustomerRecord } from '../types/customer-record.types.js';

export interface CustomerCommands {
  create(
    organizationId: string,
    input: CustomerInputDto,
    tx: AppTransaction,
  ): Promise<CustomerRecord>;
}
