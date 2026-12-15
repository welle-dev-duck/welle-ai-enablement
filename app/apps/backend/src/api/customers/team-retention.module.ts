import { Module } from '@nestjs/common';
import { retainCustomers } from './repositories/team-retention.repository.js';
import { CUSTOMERS_RETENTION } from './team-retention.tokens.js';

@Module({
  providers: [{ provide: CUSTOMERS_RETENTION, useValue: retainCustomers }],
  exports: [CUSTOMERS_RETENTION],
})
export class CustomersRetentionModule {}
