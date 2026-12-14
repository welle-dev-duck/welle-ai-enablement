import { OutboxRepository } from '../repositories/outbox.repository.js';
import {
  Injectable,
  Logger,
  type BeforeApplicationShutdown,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';
import { setTimeout as delay } from 'node:timers/promises';
import { ProcessRole } from '../../config/types/process-role.types.js';
import { QueueOperations } from '../types/queue-operations.types.js';

@Injectable()
export class QueueOperationsService
  implements OnApplicationBootstrap, BeforeApplicationShutdown
{
  private readonly logger = new Logger(QueueOperationsService.name);
  private readonly redis: Redis;
  private timer?: NodeJS.Timeout;
  private pruning?: Promise<number>;
  private dispatchDeferrals = 0;
  private stalledJobs = 0;
  private postgresProbe?: Promise<boolean>;
  private transportHealthy = () => true;
  private readonly role: ProcessRole;

  constructor(
    private readonly outbox: OutboxRepository,
    private readonly config: ConfigService,
  ) {
    this.role = config.get<ProcessRole>('PROCESS_ROLE') ?? ProcessRole.COMBINED;
    this.redis = new Redis(
      config.get<string>('REDIS_URL') || 'redis://127.0.0.1:6379',
      {
        enableOfflineQueue: false,
        connectTimeout: QueueOperations.PROBE_TIMEOUT_MS,
        commandTimeout: QueueOperations.PROBE_TIMEOUT_MS,
        maxRetriesPerRequest: 0,
      },
    );
    this.redis.on('error', () => undefined);
  }

  onApplicationBootstrap() {
    if (
      this.role === ProcessRole.COMBINED ||
      this.role === ProcessRole.DISPATCHER
    ) {
      this.timer = setInterval(
        () => void this.prune(),
        QueueOperations.PRUNE_INTERVAL_MS,
      );
      this.timer.unref();
    }
  }

  deferDispatch() {
    this.dispatchDeferrals++;
  }

  recordStall() {
    this.stalledJobs++;
  }

  observeTransport(healthy: () => boolean) {
    this.transportHealthy = healthy;
  }

  async readiness() {
    this.postgresProbe ??= this.outbox
      .ping(QueueOperations.PROBE_TIMEOUT_MS)
      .then(
        () => true,
        () => false,
      )
      .finally(() => {
        this.postgresProbe = undefined;
      });
    const redis = this.redis.ping().then(
      () => true,
      () => false,
    );
    const timeout = new AbortController();
    const deadline = delay(QueueOperations.PROBE_TIMEOUT_MS, false, {
      signal: timeout.signal,
    }).catch(() => false);
    try {
      const [postgresReady, redisReady] = await Promise.all([
        Promise.race([this.postgresProbe, deadline]),
        redis,
      ]);
      return { ready: postgresReady && redisReady && this.transportHealthy() };
    } finally {
      timeout.abort();
    }
  }

  prune(): Promise<number> {
    if (!this.pruning) {
      this.pruning = this.expireTerminal()
        .catch(() => {
          this.logger.warn('Outbox retention was deferred.');
          return 0;
        })
        .finally(() => {
          this.pruning = undefined;
        });
    }
    return this.pruning;
  }

  private async expireTerminal() {
    const hours = Number(
      this.config.get('QUEUE_RETENTION_HOURS') ??
        QueueOperations.RETENTION_HOURS,
    );
    return this.outbox.pruneTerminal(hours);
  }

  async metrics() {
    const rows = await this.outbox.metrics();
    return {
      queues: rows,
      dispatchDeferrals: this.dispatchDeferrals,
      stalledJobs: this.stalledJobs,
    };
  }

  async beforeApplicationShutdown() {
    if (this.timer) clearInterval(this.timer);
    await this.pruning;
    this.redis.disconnect();
  }
}
