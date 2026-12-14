import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CUSTOMER_READS } from './customers.tokens.js';
import { CustomersRepository } from './repositories/customers.repository.js';

@Module({
  imports: [DatabaseModule],
  providers: [
    CustomersRepository,
    { provide: CUSTOMER_READS, useExisting: CustomersRepository },
  ],
  exports: [CustomersRepository, CUSTOMER_READS],
})
export class CustomersPersistenceModule {}
