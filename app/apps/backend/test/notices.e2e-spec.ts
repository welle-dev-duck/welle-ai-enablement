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
    app.emails.length = 0;
    await database.cleanup(fixture.id);
  });
  afterAll(async () => {
    await app?.close();
    await database.close();
  });

  it('keeps unread state private and only marks the opened page', async () => {
    const owner = await login(fixture.owner.email, 163);
    const other = await login(fixture.member.email, 164);
    const inbox = path + '/notices';
    const status = inbox + '/status';
    const read = inbox + '/read';
    await owner.get(status).expect(200, { hasUnread: false });
    await owner
      .post(path + '/orders/personal')
      .send({
        course,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
      })
      .expect(204);
    const first = (await owner.get(inbox + '?limit=1').expect(200)).body
      .data[0];
    expect(first.unread).toBe(true);
    await owner.get(status).expect(200, { hasUnread: true });
    await other.get(status).expect(200, { hasUnread: false });
    await other
      .post(read)
      .send({ ids: [first.id] })
      .expect(204);
    await owner.post(read).send({ ids: [] }).expect(400);
    await owner
      .post(read)
      .send({ ids: ['invalid'] })
      .expect(400);
    expect((await owner.get(inbox)).body.data[0].unread).toBe(true);
    await owner
      .post(read)
      .send({ ids: [first.id] })
      .expect(204);
    await owner
      .post(read)
      .send({ ids: [first.id] })
      .expect(204);
    await owner.get(status).expect(200, { hasUnread: true });
    const notices = (await owner.get(inbox)).body.data;
    expect(notices).toMatchObject([{ unread: false }, { unread: true }]);
    await owner
      .post(read)
      .send({ ids: [notices[1].id] })
      .expect(204);
    await owner.get(status).expect(200, { hasUnread: false });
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
