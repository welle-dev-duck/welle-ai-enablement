import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module.js';
import { NoticesModule } from '../api/notices/notices.module.js';
import { AuthPersistenceModule } from './auth-persistence.module.js';
import { InvitationRepository } from './repositories/invitation.repository.js';
import { InvitationService } from './services/invitation.service.js';
@Module({
  imports: [AuthPersistenceModule, DatabaseModule, NoticesModule],
  providers: [InvitationRepository, InvitationService],
  exports: [InvitationService],
})
export class InvitationsModule {}
