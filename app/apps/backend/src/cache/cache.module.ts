import { createKeyv } from '@keyv/redis';
import type { CacheManagerOptions } from '@nestjs/cache-manager';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { CacheBackend } from './types/cache.types.js';

@Module({
  imports: [
    NestCacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService): CacheManagerOptions => {
        const ttl =
          Number(config.get('CACHE_DEFAULT_TTL_SECONDS') ?? 300) * 1_000;
        const backend =
          config.get<CacheBackend>('CACHE_DRIVER') ?? CacheBackend.REDIS;
        return backend === CacheBackend.REDIS
          ? {
              ttl,
              stores: [createKeyv(config.getOrThrow<string>('REDIS_URL'))],
            }
          : { ttl };
      },
    }),
  ],
  exports: [NestCacheModule],
})
export class CacheModule {}
