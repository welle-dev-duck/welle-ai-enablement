import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module.js';
import { CustomersPersistenceModule } from '../customers/customers-persistence.module.js';
import { MEMBER_ACTIVITY_CONTRIBUTION } from '../organizations/organizations.tokens.js';
import { QuotesReadModule } from '../quotes/quotes-read.module.js';
import { PROJECT_AUDIT, PROJECT_READS } from './projects.tokens.js';
import { ProjectAuditRepository } from './repositories/project-audit.repository.js';
import { ProjectsRepository } from './repositories/projects.repository.js';

@Module({
  imports: [DatabaseModule, CustomersPersistenceModule, QuotesReadModule],
  providers: [
    ProjectsRepository,
    ProjectAuditRepository,
    { provide: PROJECT_READS, useExisting: ProjectsRepository },
    { provide: PROJECT_AUDIT, useExisting: ProjectAuditRepository },
    {
      provide: MEMBER_ACTIVITY_CONTRIBUTION,
      useExisting: ProjectAuditRepository,
    },
  ],
  exports: [
    ProjectsRepository,
    ProjectAuditRepository,
    PROJECT_READS,
    PROJECT_AUDIT,
    MEMBER_ACTIVITY_CONTRIBUTION,
  ],
})
export class ProjectsPersistenceModule {}
