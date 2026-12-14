import { randomUUIDv7 } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import request from 'supertest';
import { QueueName } from '../src/queue/types/queue-routing.types.js';
import { createTestApplication } from './support/test-application.js';
import { TestDatabase } from './support/test-database.js';

it('retains pending and leased events and reports queue counts without payloads', async () => {
  const database = await new TestDatabase().start();
  const application = await createTestApplication(database);
  try {
    await application.app.init();
    const client = request(application.app.getHttpServer());
    await client.get('/api/health/live').expect(200, { live: true });
    await vi.waitFor(() =>
      client.get('/api/health/ready').expect(200, { ready: true }),
    );

    const { QueueOperationsService } = await import(
      pathToFileURL(resolve('dist/queue/services/queue-operations.service.js'))
        .href
    );
    const operations = application.app.get(QueueOperationsService);
    const [pending, leased, success, failure, recent] = Array.from(
      { length: 5 },
      () => randomUUIDv7(),
    );
    await database.pool.query(
      `
      insert into work_outbox (id, kind, queue_name, payload, created_at, leased_until, delivered_at, processed_at, failed_at, recovered_at)
      values ($1, 'test.work', $6, '{"text":"private payload"}', now() - interval '20 days', now() + interval '1 day', null, null, null, null),
             ($2, 'test.work', $6, '{}', now() - interval '20 days', now() + interval '1 day', null, now() - interval '18 days', null, null),
             ($3, 'test.work', $7, '{}', now() - interval '20 days', null, null, now() - interval '18 days', null, null),
             ($4, 'test.work', $7, '{}', now() - interval '20 days', null, null, null, now() - interval '18 days', null),
             ($5, 'test.work', $7, '{}', now() - interval '20 seconds', null, now() - interval '10 seconds', null, now(), now())
    `,
      [
        pending,
        leased,
        success,
        failure,
        recent,
        QueueName.LEGACY,
        QueueName.FAST,
      ],
    );

    expect(await operations.prune()).toBe(2);
    const { rows } = await database.pool.query<{ id: string }>(
      'select id from work_outbox order by id',
    );
    expect(rows.map(({ id }) => id).sort()).toEqual(
      [pending, leased, recent].sort(),
    );
    const metrics = await operations.metrics();
    expect(metrics).toMatchObject({
      dispatchDeferrals: 0,
      queues: expect.arrayContaining([
        expect.objectContaining({ queue: QueueName.LEGACY, pending: 1 }),
        expect.objectContaining({
          queue: QueueName.FAST,
          failed_handlers: 1,
          recovered: 1,
          average_delivery_seconds: 10,
        }),
      ]),
    });
    expect(JSON.stringify(metrics)).not.toContain('private payload');
  } finally {
    try {
      await application.close();
    } finally {
      await database.close();
    }
  }
});
