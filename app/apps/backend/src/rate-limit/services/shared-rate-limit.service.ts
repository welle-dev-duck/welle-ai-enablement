import { createHash } from 'node:crypto';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { ThrottlerStorage } from '@nestjs/throttler';
import type { BetterAuthOptions } from 'better-auth';
import { Redis } from 'ioredis';
import { RateLimitDriver } from '../types/rate-limit.types.js';
import { consumeAuthQuota, consumeNestQuota } from '../utils/redis-quota.js';

class RateLimitStoreUnavailable extends ServiceUnavailableException {
  constructor() {
    super('Rate limiting is temporarily unavailable.');
  }
}

@Injectable()
export class SharedRateLimitService implements OnApplicationShutdown {
  readonly auth?: NonNullable<BetterAuthOptions['rateLimit']>['customStorage'];
  readonly nest?: ThrottlerStorage;
  private readonly redis?: Redis;

  constructor(config: ConfigService) {
    if (config.get('RATE_LIMIT_DRIVER') !== RateLimitDriver.REDIS) return;

    const namespace = config.getOrThrow<string>('RATE_LIMIT_NAMESPACE');
    const redis = new Redis(config.getOrThrow<string>('REDIS_URL'), {
      connectTimeout: 1000,
      commandTimeout: 500,
      enableOfflineQueue: false,
      autoResendUnfulfilledCommands: false,
      maxRetriesPerRequest: 0,
    });
    redis.on('error', () => undefined);
    this.redis = redis;
    const logger = new Logger(SharedRateLimitService.name);
    let lastFailureLog = 0;
    const unavailable = (error: unknown) => {
      const now = Date.now();
      if (now - lastFailureLog >= 30_000) {
        lastFailureLog = now;
        logger.warn(
          `Shared quota update failed (${redis.status}, ${error instanceof Error ? error.name : 'unknown'}).`,
        );
      }
      return new RateLimitStoreUnavailable();
    };

    const keyFor = (subject: string) =>
      `rate-limit:${namespace}:{${createHash('sha256').update(subject).digest('hex')}}`;

    this.auth = {
      async consume(key, rule) {
        try {
          const retryAfter = Number(
            await redis.eval(
              consumeAuthQuota,
              1,
              keyFor(`auth:${key}`),
              rule.max,
              rule.window * 1000,
            ),
          );
          return retryAfter === 0
            ? { allowed: true, retryAfter: null }
            : { allowed: false, retryAfter };
        } catch (error) {
          throw unavailable(error);
        }
      },
    };

    this.nest = {
      async increment(key, ttl, limit, blockDuration, name) {
        const quota = keyFor(`http:${name}:${key}`);
        try {
          const [totalHits, timeToExpire, timeToBlockExpire] =
            (await redis.eval(
              consumeNestQuota,
              2,
              quota,
              `${quota}:blocked`,
              ttl,
              limit,
              blockDuration,
            )) as [number, number, number];
          return {
            totalHits,
            timeToExpire,
            timeToBlockExpire,
            isBlocked: timeToBlockExpire > 0,
          };
        } catch (error) {
          throw unavailable(error);
        }
      },
    };
  }

  withAuthHandler<T extends { handler(request: Request): Promise<Response> }>(
    auth: T,
  ): T {
    if (!this.auth) return auth;
    // The Better Auth request hook runs outside its endpoint error handler.
    return {
      ...auth,
      async handler(request) {
        try {
          return await auth.handler(request);
        } catch (error) {
          if (!(error instanceof RateLimitStoreUnavailable)) throw error;
          return Response.json(
            { message: error.message },
            {
              status: error.getStatus(),
              headers: { 'Cache-Control': 'no-store' },
            },
          );
        }
      },
    };
  }

  onApplicationShutdown() {
    this.redis?.disconnect();
  }
}
