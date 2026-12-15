import { QUOTES_RETENTION } from '../api/quotes/team-retention.tokens.js';
import { PROJECTS_RETENTION } from '../api/projects/team-retention.tokens.js';
import { CUSTOMERS_RETENTION } from '../api/customers/team-retention.tokens.js';
import { BRANDINGS_RETENTION } from '../api/brandings/team-retention.tokens.js';
import { JoinRepository } from './repositories/join.repository.js';
import { CustomersRetentionModule } from '../api/customers/team-retention.module.js';
import { ProjectsRetentionModule } from '../api/projects/team-retention.module.js';
import { QuotesRetentionModule } from '../api/quotes/team-retention.module.js';
import { BrandingsRetentionModule } from '../api/brandings/team-retention.module.js';
import type { TeamRetentionCheck } from '../common/types/team-retention.types.js';
import { TEAM_RETENTION, NOTICE_RECIPIENTS } from './auth.tokens.js';
import { DatabaseModule } from '../database/database.module.js';
import { MembershipService } from './services/membership.service.js';
import { MembershipRepository } from './repositories/membership.repository.js';
import { Module } from '@nestjs/common';
import { ORGANIZATION_MEMBERSHIPS } from './auth.tokens.js';
import { AuthAccessRepository } from './repositories/auth-access.repository.js';

@Module({
  imports: [
    DatabaseModule,
    CustomersRetentionModule,
    ProjectsRetentionModule,
    QuotesRetentionModule,
    BrandingsRetentionModule,
  ],
  providers: [
    {
      provide: TEAM_RETENTION,
      inject: [
        CUSTOMERS_RETENTION,
        PROJECTS_RETENTION,
        QUOTES_RETENTION,
        BRANDINGS_RETENTION,
      ],
      useFactory: (...checks: TeamRetentionCheck[]) => checks,
    },
    MembershipService,
    MembershipRepository,
    JoinRepository,
    AuthAccessRepository,
    { provide: NOTICE_RECIPIENTS, useExisting: AuthAccessRepository },
    { provide: ORGANIZATION_MEMBERSHIPS, useExisting: AuthAccessRepository },
  ],
  exports: [
    MembershipRepository,
    JoinRepository,
    NOTICE_RECIPIENTS,
    MembershipService,
    AuthAccessRepository,
    ORGANIZATION_MEMBERSHIPS,
  ],
})
export class AuthPersistenceModule {}
