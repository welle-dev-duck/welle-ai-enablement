import { DatabaseModule } from '../../database/database.module.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { QueueModule } from '../../queue/queue.module.js';
import { CustomersPersistenceModule } from '../customers/customers-persistence.module.js';
import { QuotesReadModule } from '../quotes/quotes-read.module.js';
import { ProjectsPersistenceModule } from './projects-persistence.module.js';
import { PROJECT_COMMANDS } from './projects.tokens.js';
import { ProjectsController } from './controllers/projects.controller.js';
import { ProjectsService } from './services/projects.service.js';
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    QueueModule,
    CustomersPersistenceModule,
    QuotesReadModule,
    ProjectsPersistenceModule,
  ],
  controllers: [ProjectsController],
  providers: [
    ProjectsService,
    { provide: PROJECT_COMMANDS, useExisting: ProjectsService },
  ],
  exports: [PROJECT_COMMANDS],
})
export class ProjectsModule {}
