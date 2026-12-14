import { DatabaseModule } from '../database/database.module.js';
import { UploadIntentsRepository } from './repositories/upload-intents.repository.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { StorageModule as NestStorageModule } from '@nestjs/storage';

import { StorageFilesController } from './storage-files.controller.js';
import { createStorageOptions } from './storage.config.js';
import { StorageService } from './storage.service.js';
import { BOUNDED_ASSET_READER, STORAGE } from './storage.tokens.js';

@Module({
  imports: [
    DatabaseModule,
    ConfigModule,
    NestStorageModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: createStorageOptions,
    }),
  ],
  controllers: [StorageFilesController],
  providers: [
    UploadIntentsRepository,
    StorageService,
    { provide: STORAGE, useExisting: StorageService },
    { provide: BOUNDED_ASSET_READER, useExisting: StorageService },
  ],
  exports: [STORAGE, BOUNDED_ASSET_READER],
})
export class StorageModule {}
