import { NoticesModule } from '../notices/notices.module.js';
import { LEARNING_SUMMARIES } from './learning.tokens.js';
import { CertificateController } from './controllers/certificate.controller.js';
import { CertificateService } from './services/certificate.service.js';
import { CertificateRepository } from './repositories/certificate.repository.js';
import { CompletionService } from './services/completion.service.js';
import { CompletionRepository } from './repositories/completion.repository.js';
import { AssessmentController } from './controllers/assessment.controller.js';
import { AssessmentService } from './services/assessment.service.js';
import { AssessmentRepository } from './repositories/assessment.repository.js';
import { PracticeController } from './controllers/practice.controller.js';
import { PracticeService } from './services/practice.service.js';
import { PracticeRepository } from './repositories/practice.repository.js';
import { StudyController } from './controllers/study.controller.js';
import { StudyService } from './services/study.service.js';
import { StudyRepository } from './repositories/study.repository.js';
import { MaterialsService } from './services/materials.service.js';
import { ProgressRepository } from './repositories/progress.repository.js';
import { DatabaseModule } from '../../database/database.module.js';
import { Module } from '@nestjs/common';
import { AuthModule } from '../../auth/auth.module.js';
import { CatalogModule } from '../catalog/catalog.module.js';
import { LicensingModule } from '../licensing/licensing.module.js';
import { LearningController } from './controllers/learning.controller.js';
import { LearningService } from './services/learning.service.js';
@Module({
  imports: [
    NoticesModule,
    DatabaseModule,
    AuthModule,
    CatalogModule,
    LicensingModule,
  ],
  controllers: [
    CertificateController,
    AssessmentController,
    PracticeController,
    StudyController,
    LearningController,
  ],
  exports: [LEARNING_SUMMARIES],
  providers: [
    { provide: LEARNING_SUMMARIES, useExisting: ProgressRepository },
    CertificateService,
    CertificateRepository,
    CompletionService,
    CompletionRepository,
    AssessmentService,
    AssessmentRepository,
    PracticeService,
    PracticeRepository,
    StudyService,
    StudyRepository,
    MaterialsService,
    ProgressRepository,
    LearningService,
  ],
})
export class LearningModule {}
