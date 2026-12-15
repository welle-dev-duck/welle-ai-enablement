import { noticeQueue, replayRecent } from './support/notice-queue.js';

import { pilotCatalog } from '../src/api/catalog/courses.hu.js';
import { randomUUIDv7 } from 'node:crypto';
import request from 'supertest';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Course notifications', () => {
  const database = new TestDatabase();
  let app: Awaited<ReturnType<typeof createTestApplication>>;
  let fixture: TestFixture;
  const path = '/api/courses';
  const course = 'llm-fundamentals';
  async function login(email: string, idx: number) {
    const agent = request
      .agent(app.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.23.0.' + idx);
    await signInWithOtp(agent, email, app);
    return agent;
  }
  beforeAll(async () => {
    await database.start();
    app = await createTestApplication(database);
    await app.app.init();
  }, 60000);
  beforeEach(async () => {
    fixture = await database.seed();
  });
  afterEach(async () => {
    await app.flushJobs();
    await database.cleanup(fixture.id);
  });
  afterAll(async () => {
    await app?.close();
    await database.close();
  });

  it('delivers private purchase and activation once across rollback, restart and retries', async () => {
    const agent = await login(fixture.owner.email, 161);
    const inbox = path + '/notices';
    await agent.get(inbox).expect(200);
    const input = {
      course,
      catalogVersion: pilotCatalog.version,
      requestId: randomUUIDv7(),
    };
    const buy = () => agent.post(path + '/orders/personal').send(input);
    await database.pool.query(
      "ALTER TABLE course_notice ADD CONSTRAINT stop_notices CHECK (subject <> 'Sikeres vásárlás')",
    );
    try {
      await buy().expect(500);
    } finally {
      await database.pool.query(
        'ALTER TABLE course_notice DROP CONSTRAINT stop_notices',
      );
    }
    expect((await agent.get(inbox)).body.data).toEqual([]);
    await agent.get(path + '/orders').expect(200, []);
    await app.flushJobs();
    expect(
      app.emails.filter((m) => m.subject.startsWith('Welle · ')),
    ).toHaveLength(0);
    const transport = noticeQueue(database);
    try {
      await transport.pause();
      await buy().expect(204);
      await buy().expect(204);
      const list = (await agent.get(inbox)).body.data;
      expect(list).toHaveLength(2);
      expect(list).toContainEqual(
        expect.objectContaining({ href: '/orders?receipt=' + input.requestId }),
      );
      expect(list).toContainEqual(
        expect.objectContaining({
          href: '/learn/' + pilotCatalog.courses[0].id,
        }),
      );
      await app.close();
      app = await createTestApplication(database);
      await app.app.init();
      await transport.resume();
      await app.flushJobs();
      expect(app.emails).toHaveLength(2);
      for (const message of list)
        expect(app.emails).toContainEqual(
          expect.objectContaining({
            to: fixture.owner.email,
            subject: 'Welle · ' + message.subject,
            text: expect.stringContaining(message.href),
          }),
        );
      await replayRecent(transport);
      expect(app.emails).toHaveLength(2);
      const other = await login(fixture.member.email, 162);
      expect((await other.get(inbox).expect(200)).body.data).toEqual([]);
      await other.get(path + '/orders/receipt/' + input.requestId).expect(404);
    } finally {
      await transport.resume();
      await transport.close();
    }
  }, 45000);
});
