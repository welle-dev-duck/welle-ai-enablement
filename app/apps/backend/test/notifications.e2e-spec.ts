import request from 'supertest';
import { Queue } from 'bullmq';
import { randomUUIDv7 } from 'node:crypto';
import { NotificationJobKind } from '../src/notifications/types/notification-job.types.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';

describe('Durable log-only notification journey', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
  let data: TestFixture;
  let transport: Queue;
  beforeAll(async () => {
    database = await new TestDatabase().start();
    data = await database.seed();
    application = await createTestApplication(database);
    await application.app.init();
    transport = new Queue('work', {
      prefix: 'welle-test-' + database.id,
      connection: { host: '127.0.0.1', port: 56380 },
    });
  }, 60000);
  afterAll(async () => {
    try {
      await application?.flushJobs();
      if (data) await database.cleanup(data.id);
      await application?.close();
      await transport?.obliterate({ force: true });
      await transport?.close();
    } finally {
      await database?.close();
    }
  });
  it('persists an email request through restart and processes a repeated queue delivery only once', async () => {
    await transport.pause();
    await request(application.app.getHttpServer())
      .post('/api/auth/email-otp/send-verification-otp')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .send({
        email: data.owner.email,
        type: 'sign-in',
      })
      .expect(200);
    expect(application.emails).toHaveLength(0);
    await application.close();
    application = await createTestApplication(database);
    await application.app.init();
    await transport.resume();
    await application.flushJobs();
    await vi.waitFor(() => expect(application.emails).toHaveLength(1), {
      timeout: 10000,
    });
    expect(application.emails[0]).toMatchObject({ to: data.owner.email });
    expect(application.emails[0].text).toMatch(/\b\d{6}\b/);
    const jobs = await transport.getJobs(['completed']);
    expect(jobs).toHaveLength(1);
    expect(jobs[0].id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    await jobs[0].retry('completed', { resetAttemptsStarted: true });
    await vi.waitFor(
      async () => expect(await jobs[0].getState()).toBe('completed'),
      { timeout: 10000 },
    );
    expect(application.emails).toHaveLength(1);
  });

  it('does not recreate a job whose handler failure was recorded', async () => {
    const id = randomUUIDv7();
    await database.pool.query(
      "INSERT INTO work_outbox (id, kind, payload) VALUES ($1, $2, '{}'::jsonb)",
      [id, NotificationJobKind.EMAIL],
    );
    await application.flushJobs(NotificationJobKind.EMAIL);
    const failed = await vi.waitFor(async () => {
      const job = await transport.getJob(id);
      if (!job) throw new Error('Expected the failed BullMQ job.');
      expect(await job.getState()).toBe('failed');
      return job;
    });
    const result = await database.pool.query<{ failed_at: Date | null }>(
      "UPDATE work_outbox SET leased_until = now() - interval '1 second' WHERE id = $1 RETURNING failed_at",
      [id],
    );
    expect(result.rows[0].failed_at).toBeInstanceOf(Date);
    await failed.remove();
    await application.flushJobs();
    expect(await transport.getJob(id)).toBeUndefined();
  });

  it('replaces a failed Redis job when its durable event remains pending', async () => {
    const id = randomUUIDv7();
    await database.pool.query(
      "insert into work_outbox (id, kind, payload) values ($1, 'test.missing-handler', '{}')",
      [id],
    );
    await application.flushJobs();
    await vi.waitFor(async () =>
      expect(await (await transport.getJob(id))?.getState()).toBe('failed'),
    );
    const email = `recovered.${id}@example.test`;
    await database.pool.query(
      `
      update work_outbox set kind = $2, payload = $3, failed_at = null, leased_until = now() - interval '1 second'
      where id = $1 and delivered_at is not null
    `,
      [
        id,
        NotificationJobKind.EMAIL,
        { to: email, subject: 'Restored event', text: 'Recovered' },
      ],
    );

    await application.flushJobs();
    await vi.waitFor(async () =>
      expect(await (await transport.getJob(id))?.getState()).toBe('completed'),
    );
    const { rows } = await database.pool.query(
      'select recovered_at from work_outbox where id = $1',
      [id],
    );
    expect(rows[0].recovered_at).toBeInstanceOf(Date);
    expect(application.emails.filter(({ to }) => to === email)).toHaveLength(1);
  });
});
