import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';

import { RateLimitStorageModule } from './rate-limit-storage.module.js';
import { UserAwareThrottlerGuard } from './rate-limit.guard.js';
import { shouldSkipNestRateLimit } from './rate-limit.skip.js';
import { SharedRateLimitService } from './services/shared-rate-limit.service.js';
import { RateLimitPolicy } from './types/rate-limit.types.js';

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [RateLimitStorageModule],
      inject: [SharedRateLimitService],
      useFactory: (shared: SharedRateLimitService) => ({
        storage: shared.nest,
        throttlers: [
          {
            name: 'default',
            ...RateLimitPolicy.READ,
            skipIf: shouldSkipNestRateLimit,
          },
        ],
      }),
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: UserAwareThrottlerGuard,
    },
  ],
})
export class RateLimitModule {}
