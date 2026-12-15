import { ConditionalModule } from '@nestjs/config';
import { developmentExamples } from '../../config/development-examples.js';
import { MemberActivityRepository } from './repositories/member-activity.repository.js';
import { DatabaseModule } from '../../database/database.module.js';
import { OrganizationProfilesRepository } from './repositories/organization-profiles.repository.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { ProjectsPersistenceModule } from '../projects/projects-persistence.module.js';
import { OrganizationsController } from './controllers/organizations.controller.js';
import {
  DOCUMENT_BUSINESS_PROFILE,
  ORGANIZATION_QUOTE_DEFAULTS,
} from './organizations.tokens.js';
import { MemberActivityService } from './services/member-activity.service.js';
import { OrganizationProfileService } from './services/organization-profile.service.js';
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    ConditionalModule.registerWhen(
      ProjectsPersistenceModule,
      developmentExamples,
    ),
  ],
  controllers: [OrganizationsController],
  providers: [
    MemberActivityRepository,
    OrganizationProfilesRepository,
    OrganizationProfileService,
    {
      provide: ORGANIZATION_QUOTE_DEFAULTS,
      useExisting: OrganizationProfileService,
    },
    MemberActivityService,
    {
      provide: DOCUMENT_BUSINESS_PROFILE,
      useExisting: OrganizationProfileService,
    },
  ],
  exports: [DOCUMENT_BUSINESS_PROFILE, ORGANIZATION_QUOTE_DEFAULTS],
})
export class OrganizationsModule {}
