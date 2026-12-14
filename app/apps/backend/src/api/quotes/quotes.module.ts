import { PublicationsRepository } from './repositories/publications.repository.js';
import { DatabaseModule } from '../../database/database.module.js';
import { QuotesRepository } from './repositories/quotes.repository.js';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from '../../auth/auth.module.js';
import { NotificationsModule } from '../../notifications/notifications.module.js';
import { BrandingsModule } from '../brandings/brandings.module.js';
import { CustomersModule } from '../customers/customers.module.js';
import { CustomersPersistenceModule } from '../customers/customers-persistence.module.js';
import { ProjectsPersistenceModule } from '../projects/projects-persistence.module.js';
import { OrganizationsModule } from '../organizations/organizations.module.js';
import { ProjectsModule } from '../projects/projects.module.js';
import { PresentationsController } from './controllers/presentations.controller.js';
import { PublicOffersController } from './controllers/public-offers.controller.js';
import { PublicationsController } from './controllers/publications.controller.js';
import { QuotesController } from './controllers/quotes.controller.js';
import { QUOTE_DOCUMENT } from './quotes.tokens.js';
import { OfferPdfService } from './services/offer-pdf.service.js';
import { PresentationsService } from './services/presentations.service.js';
import { PublicationsService } from './services/publications.service.js';
import { QuotesService } from './services/quotes.service.js';
import { QuoteCommandsService } from './services/quote-commands.service.js';
@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    NotificationsModule,
    ConfigModule,
    OrganizationsModule,
    ProjectsModule,
    BrandingsModule,
    CustomersModule,
    CustomersPersistenceModule,
    ProjectsPersistenceModule,
  ],
  controllers: [
    QuotesController,
    PresentationsController,
    PublicationsController,
    PublicOffersController,
  ],
  providers: [
    PublicationsRepository,
    QuotesRepository,
    QuotesService,
    QuoteCommandsService,
    { provide: QUOTE_DOCUMENT, useExisting: QuotesService },
    OfferPdfService,
    PresentationsService,
    PublicationsService,
  ],
})
export class QuotesModule {}
