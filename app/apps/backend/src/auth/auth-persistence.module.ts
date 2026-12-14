import { Module } from '@nestjs/common';
import { ORGANIZATION_MEMBERSHIPS } from './auth.tokens.js';
import { AuthAccessRepository } from './repositories/auth-access.repository.js';

@Module({
  providers: [
    AuthAccessRepository,
    { provide: ORGANIZATION_MEMBERSHIPS, useExisting: AuthAccessRepository },
  ],
  exports: [AuthAccessRepository, ORGANIZATION_MEMBERSHIPS],
})
export class AuthPersistenceModule {}
