import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SharedRateLimitService } from './services/shared-rate-limit.service.js';

@Module({
  imports: [ConfigModule],
  providers: [SharedRateLimitService],
  exports: [SharedRateLimitService],
})
export class RateLimitStorageModule {}
