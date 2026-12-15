import { StaffModule } from './api/staff/staff.module.js';
import { ReportingModule } from './api/reporting/reporting.module.js';
import { LearningModule } from './api/learning/learning.module.js';
import { developmentExamples } from './config/development-examples.js';
import { Module } from '@nestjs/common';
import { ConditionalModule, ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { DrizzleModule } from '@nestjs/drizzle';
import { drizzle } from 'drizzle-orm/node-postgres';
import { resolve } from 'node:path';
import { BrandingsModule } from './api/brandings/brandings.module.js';
import { OrdersModule } from './api/orders/orders.module.js';
import { InquiriesModule } from './api/inquiries/inquiries.module.js';
import { CustomersModule } from './api/customers/customers.module.js';
import { OrganizationsModule } from './api/organizations/organizations.module.js';
import { ProjectsModule } from './api/projects/projects.module.js';
import { QuotesModule } from './api/quotes/quotes.module.js';
import { AuthModule } from './auth/auth.module.js';
import { ApiErrorFilter } from './common/filters/api-error.filter.js';
import { validateEnvironment } from './config/environment.js';
import * as schema from './database/models/index.js';
import { RateLimitModule } from './rate-limit/rate-limit.module.js';

@Module({
  providers: [{ provide: APP_FILTER, useClass: ApiErrorFilter }],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: [
        resolve(process.cwd(), '.env.local'),
        resolve(process.cwd(), '.env'),
      ],
      validate: validateEnvironment,
    }),
    DrizzleModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        drizzle,
        connection: config.getOrThrow<string>('DATABASE_URL'),
        schema,
      }),
    }),
    AuthModule,
    RateLimitModule,
    BrandingsModule,
    OrganizationsModule,
    InquiriesModule,
    OrdersModule,
    LearningModule,
    ReportingModule,
    StaffModule,
    ConditionalModule.registerWhen(CustomersModule, developmentExamples),
    ConditionalModule.registerWhen(ProjectsModule, developmentExamples),
    ConditionalModule.registerWhen(QuotesModule, developmentExamples),
  ],
})
export class AppModule {}
