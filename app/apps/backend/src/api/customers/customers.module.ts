import { DatabaseModule } from '../../database/database.module.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { ProjectsPersistenceModule } from '../projects/projects-persistence.module.js';
import { CustomersPersistenceModule } from './customers-persistence.module.js';
import { CUSTOMER_COMMANDS } from './customers.tokens.js';
import { CustomersController } from './controllers/customers.controller.js';
import { CustomersService } from './services/customers.service.js';
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    CustomersPersistenceModule,
    ProjectsPersistenceModule,
  ],
  controllers: [CustomersController],
  providers: [
    CustomersService,
    { provide: CUSTOMER_COMMANDS, useExisting: CustomersService },
  ],
  exports: [CUSTOMER_COMMANDS],
})
export class CustomersModule {}
