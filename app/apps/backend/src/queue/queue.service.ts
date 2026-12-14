import { OutboxRepository } from './repositories/outbox.repository.js';
import {
  Injectable,
  Logger,
  type OnApplicationBootstrap,
  type BeforeApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { randomUUIDv7 } from 'node:crypto';
import { ProcessRole } from '../config/types/process-role.types.js';
import type { AppTransaction } from '../database/types/database.types.js';
import type {
  OutboxPublisher,
  TransactionalOutbox,
} from './interfaces/outbox-publisher.interface.js';
import { OutboxProcessor } from './processors/outbox.processor.js';
import { QueueOperationsService } from './services/queue-operations.service.js';
import {
  OutboxDispatch,
  type NewOutboxEvent,
  type OutboxPayload,
} from './types/outbox.types.js';
import {
  QueueName,
  QueueRouting,
  type QueueLane,
} from './types/queue-routing.types.js';

@Injectable()
export class QueueService
  implements
    OnApplicationBootstrap,
    BeforeApplicationShutdown,
    OutboxPublisher,
    TransactionalOutbox
{
  private readonly queues = new Map<QueueName, Queue>();
  private readonly workers: Worker[] = [];
  private readonly dispatching = new Map<QueueName, Promise<void>>();
  private readonly activeJobs = new Set<Promise<void>>();
  private timer: NodeJS.Timeout | undefined;
  private producer: Redis | undefined;
  private consumer: Redis | undefined;
  private stopped = false;
  private readonly logger = new Logger(QueueService.name);

  constructor(
    private readonly outbox: OutboxRepository,

    private readonly config: ConfigService,
    private readonly processor: OutboxProcessor,
    private readonly operations: QueueOperationsService,
  ) {}

  enqueue(
    transaction: AppTransaction,
    kind: string,
    payload: OutboxPayload,
    lane: QueueLane = QueueName.FAST,
  ) {
    return this.insertEvent({ kind, payload }, lane, transaction);
  }

  publish(kind: string, payload: OutboxPayload) {
    return this.insertEvent({ kind, payload }, QueueName.FAST);
  }

  async remove(tx: AppTransaction, ids: string[]) {
    return this.outbox.remove(tx, ids);
  }

  private async insertEvent(
    event: NewOutboxEvent,
    lane: QueueLane,
    transaction?: AppTransaction,
  ) {
    const id = randomUUIDv7();
    const route = this.config.get<QueueRouting>('QUEUE_ROUTING');
    const queueName = route === QueueRouting.SPLIT ? lane : QueueName.LEGACY;
    await this.outbox.insert({ id, queueName, ...event }, transaction);
    return id;
  }

  onApplicationBootstrap() {
    const url = new URL(
      this.config.get<string>('REDIS_URL') || 'redis://127.0.0.1:6379',
    );
    const connection = {
      host: url.hostname,
      port: Number(url.port || 6379),
      username: url.username ? decodeURIComponent(url.username) : undefined,
      password: url.password ? decodeURIComponent(url.password) : undefined,
      db: Number(url.pathname.slice(1) || 0),
      maxRetriesPerRequest: null,
      ...(url.protocol === 'rediss:' ? { tls: {} } : {}),
    };
    const prefix = this.config.get<string>('QUEUE_NAMESPACE') || 'welle';
    const role =
      this.config.get<ProcessRole>('PROCESS_ROLE') ?? ProcessRole.COMBINED;
    const queueNames = Object.values(QueueName);
    if (role === ProcessRole.COMBINED || role === ProcessRole.DISPATCHER) {
      this.producer = new Redis({
        ...connection,
        maxRetriesPerRequest: 1,
        connectTimeout: 5000,
        commandTimeout: 5000,
      });
      this.producer.on('error', () => {});
      for (const name of queueNames) {
        const queue = new Queue(name, { connection: this.producer, prefix });
        queue.on('error', () =>
          this.logger.warn(
            'Queue connection unavailable; persisted jobs remain pending.',
          ),
        );
        this.queues.set(name, queue);
      }
      this.timer = setInterval(
        () => void this.dispatch(),
        OutboxDispatch.POLL_MS,
      );
      this.timer.unref();
      void this.dispatch();
    }
    if (role === ProcessRole.COMBINED || role === ProcessRole.WORKER) {
      this.consumer = new Redis(connection);
      this.consumer.on('error', () => {});
      for (const name of queueNames) {
        const worker = new Worker(
          name,
          (job) => this.processJob(String(job.data.outboxId), name),
          {
            connection: this.consumer,
            prefix,
            concurrency: 2,
            maxStalledCount: 0,
            maxStartedAttempts: 1,
          },
        );
        worker.on('error', () =>
          this.logger.warn('Worker connection unavailable.'),
        );
        worker.on('stalled', () => this.operations.recordStall());
        worker.on('failed', () =>
          this.logger.warn(
            'Background operation failed; no automatic paid retry.',
          ),
        );
        this.workers.push(worker);
      }
    }
    this.operations.observeTransport(
      () =>
        !this.stopped &&
        (!this.producer || this.producer.status === 'ready') &&
        (!this.consumer ||
          (this.consumer.status === 'ready' &&
            this.workers.every((worker) => worker.isRunning()))),
    );
  }

  private processJob(id: string, name: QueueName) {
    const active = this.processor.process(id, name).finally(() => {
      this.activeJobs.delete(active);
    });
    this.activeJobs.add(active);
    return active;
  }

  async dispatch() {
    await Promise.all(
      Array.from(this.queues, ([name, queue]) =>
        this.dispatchQueue(name, queue),
      ),
    );
  }

  private dispatchQueue(name: QueueName, queue: Queue) {
    if (this.stopped || this.producer?.status !== 'ready')
      return Promise.resolve();
    const active = this.dispatching.get(name);
    if (active) return active;
    const dispatch = this.deliver(name, queue).finally(() => {
      this.dispatching.delete(name);
    });
    this.dispatching.set(name, dispatch);
    return dispatch;
  }

  private async deliver(name: QueueName, queue: Queue) {
    try {
      const rows = await this.outbox.claimDueDeliveries(name);
      for (const row of rows) {
        if (this.stopped) break;
        try {
          if (row.deliveredAt && !(await this.canRecover(name, queue, row.id)))
            continue;
          await queue.add(
            'dispatch',
            { outboxId: row.id },
            {
              jobId: row.id,
              attempts: 1,
              removeOnComplete: { age: 86400 * 7 },
              removeOnFail: { age: 86400 * 7 },
            },
          );
          await this.outbox.markDelivered(name, row);
        } catch {
          this.operations.deferDispatch();
          this.logger.warn(
            'Outbox delivery deferred; will retry the same job ID.',
          );
        }
      }
    } catch {
      if (!this.stopped) this.logger.warn('Outbox is temporarily unavailable.');
    }
  }

  private async canRecover(name: QueueName, queue: Queue, id: string) {
    const existing = await queue.getJob(id);
    if (!existing) return true;
    const state = await existing.getState();
    if (state === 'unknown') return true;
    if (state !== 'failed' && state !== 'completed') return false;
    // Redis can report a terminal outcome before a worker can write it to PostgreSQL.
    const pending = await this.outbox.isPending(name, id);
    if (!pending) return false;
    await existing.remove();
    return true;
  }

  async beforeApplicationShutdown() {
    this.stopped = true;
    if (this.timer) clearInterval(this.timer);
    this.producer?.disconnect();
    await Promise.all(this.dispatching.values());
    await Promise.all(
      this.workers.map((worker) =>
        worker.close(this.consumer?.status !== 'ready'),
      ),
    );
    await Promise.allSettled(this.activeJobs);
    await Promise.allSettled(
      Array.from(this.queues.values(), (queue) => queue.close()),
    );
    this.consumer?.disconnect();
  }
}
