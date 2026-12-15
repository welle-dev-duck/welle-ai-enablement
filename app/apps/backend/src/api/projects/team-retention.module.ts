import { Module } from '@nestjs/common';
import { retainProjects } from './repositories/team-retention.repository.js';
import { PROJECTS_RETENTION } from './team-retention.tokens.js';

@Module({
  providers: [{ provide: PROJECTS_RETENTION, useValue: retainProjects }],
  exports: [PROJECTS_RETENTION],
})
export class ProjectsRetentionModule {}
