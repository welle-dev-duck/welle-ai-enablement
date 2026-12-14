import { randomUUIDv7 } from 'node:crypto';
import { monitorEventLoopDelay, performance } from 'node:perf_hooks';
import { Redis } from 'ioredis';
import type { Pool } from 'pg';
import type { QueueOperationsService } from '../../src/queue/services/queue-operations.service.js';
import { testRedisUrl, type TestDatabase } from './test-database.js';
import type { CapacityFixtureSizes, TestFixture } from './test.types.js';

export async function seedCapacity(
  database: TestDatabase,
  fixture: TestFixture,
  sizes: CapacityFixtureSizes,
) {
  const client = await database.pool.connect();
  try {
    await client.query('begin');
    const directory = Array.from({ length: sizes.directory }, (_, index) => ({
      customer_id: randomUUIDv7(),
      project_id: randomUUIDv7(),
      name: `Site ${index + 1}`,
    }));
    const organization = fixture.organizationId;
    const directoryRows = JSON.stringify(directory);
    await client.query(
      `insert into customer (id, organization_id, name)
      select customer_id, $1, name from jsonb_to_recordset($2::jsonb) d(customer_id text, name text)`,
      [organization, directoryRows],
    );
    await client.query(
      `insert into project (id, organization_id, name)
      select project_id, $1, name from jsonb_to_recordset($2::jsonb) d(project_id text, name text)`,
      [organization, directoryRows],
    );
    await client.query(
      `insert into project_customer (project_id, customer_id, organization_id)
      select project_id, customer_id, $1 from jsonb_to_recordset($2::jsonb) d(project_id text, customer_id text)`,
      [organization, directoryRows],
    );
    const quoteIds: string[] = [];
    for (let offset = 0; offset < sizes.quotes; offset += 100) {
      const batch = Array.from(
        { length: Math.min(100, sizes.quotes - offset) },
        (_, index) => {
          const id = randomUUIDv7();
          const number = offset + index;
          quoteIds.push(id);
          return {
            id,
            title: `Facade estimate ${number + 1}`,
            ...directory[number % directory.length],
            lines: Array.from({ length: sizes.lines }, (_, position) => ({
              id: randomUUIDv7(),
              description: `Wall preparation ${position + 1}`,
              specification:
                'Clean and prepare the surface before applying the finish.',
              quantity: 24 + position,
              unit: 'm²',
              unitPrice: 35,
              vatRate: 19,
              confirmed: true,
              internalNotes: '',
            })),
          };
        },
      );
      await client.query(
        `insert into quote (id, organization_id, title, project_id, customer_id, lines)
        select id, $1, title, project_id, customer_id, lines
        from jsonb_to_recordset($2::jsonb) q(id text, title text, project_id text, customer_id text, lines jsonb)`,
        [organization, JSON.stringify(batch)],
      );
    }
    await client.query(
      `insert into work_outbox (id, kind, payload, processed_at, created_at)
      select id, 'email.notification.requested', jsonb_build_object('to', $2::text), now(), now() - interval '1 hour'
      from unnest($1::text[]) as id`,
      [
        Array.from({ length: sizes.queueHistory }, () => randomUUIDv7()),
        fixture.owner.email,
      ],
    );
    await client.query('commit');
    return quoteIds;
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

export function observeCapacity(pool: Pool, queue: QueueOperationsService) {
  const loop = monitorEventLoopDelay({ resolution: 10 });
  loop.enable();
  const redis = new Redis(testRedisUrl().href, {
    commandTimeout: 500,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 0,
  });
  redis.on('error', () => undefined);
  return {
    async sample() {
      const started = performance.now();
      const poolState = {
        total: pool.totalCount,
        idle: pool.idleCount,
        waiting: pool.waitingCount,
      };
      const poolWait = pool.connect().then((client) => {
        client.release();
        return performance.now() - started;
      });
      const redisPing = redis.ping().then(
        () => performance.now() - started,
        () => null,
      );
      const [poolWaitMs, redisPingMs, outbox] = await Promise.all([
        poolWait,
        redisPing,
        queue.metrics(),
      ]);
      const eventLoopP95Ms = loop.count ? loop.percentile(95) / 1e6 : null;
      loop.reset();
      return {
        pool: poolState,
        poolWaitMs,
        redisPingMs,
        outbox,
        eventLoopP95Ms,
        memory: process.memoryUsage(),
      };
    },
    close() {
      loop.disable();
      redis.disconnect();
    },
  };
}
