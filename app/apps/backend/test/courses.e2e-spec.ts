import { randomUUIDv7 } from 'node:crypto';
import request from 'supertest';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Course pilot', () => {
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
  it('fulfills a personal purchase once and protects the lesson', async () => {
    const person = await login(fixture.newcomer.email, 1);
    const lesson = path + '/' + course + '/lesson';
    const input = { requestId: randomUUIDv7(), course };
    const catalog = await request(app.app.getHttpServer())
      .get(path)
      .expect(200);
    expect(catalog.body).toHaveLength(2);
    expect(catalog.body[0]).not.toHaveProperty('lesson');
    await request(app.app.getHttpServer()).get(lesson).expect(401);
    await person.get(lesson).expect(403);
    const checkout = path + '/orders/personal';
    await person
      .post(checkout)
      .send({ ...input, unitPrice: 1 })
      .expect(400);
    await person.post(checkout).send(input).expect(204);
    await person.post(checkout).send(input).expect(204);
    await person
      .post(checkout)
      .send({ ...input, requestId: randomUUIDv7() })
      .expect(409);
    expect((await person.get(path + '/orders')).body).toMatchObject([
      { quantity: 1, unitPrice: 9900 },
    ]);
    await person.get(lesson).expect(200);
  });
  it('guards billing and prevents two accounts from claiming the last seat', async () => {
    const owner = await login(fixture.owner.email, 2);
    const outsider = await login(fixture.outsider.email, 3);
    const other = await login(fixture.newcomer.email, 4);
    const input = {
      requestId: randomUUIDv7(),
      course,
      teamId: fixture.organizationId,
      quantity: 1,
    };
    const order = path + '/orders/team';
    await other.post(order).send(input).expect(403);
    await owner
      .post(order)
      .send({ ...input, quantity: 0 })
      .expect(400);
    await owner
      .post(order)
      .send({ ...input, quantity: 101 })
      .expect(400);
    await owner
      .post(order)
      .send({ ...input, teamId: fixture.otherOrganizationId })
      .expect(409);
    await owner.post(order).send(input).expect(204);
    await owner.post(order).send(input).expect(204);
    const batches = async () =>
      (await owner.get(path + '/batches').expect(200)).body;
    const [batch] = await batches();
    expect(await batches()).toHaveLength(1);
    await outsider.get(path + '/batches').expect(200, []);
    await outsider
      .post(path + '/batches/' + batch.link + '/disable')
      .send({})
      .expect(404);
    const claim = path + '/claims/' + batch.link;
    await other.get(claim).expect(200);
    expect((await batches())[0].remaining).toBe(1);
    const result = await Promise.all([
      outsider.post(claim).send({}),
      other.post(claim).send({}),
    ]);
    expect(result.map((r) => r.status).sort((a, b) => a - b)).toEqual([
      200, 409,
    ]);
    const winner = result[0].status === 200 ? outsider : other;
    await winner.post(claim).send({}).expect(200);
    expect((await batches())[0].remaining).toBe(0);
    await winner.get(path + '/' + course + '/lesson').expect(200);
    await owner.get(path + '/' + course + '/lesson').expect(403);
    await owner
      .post(path + '/batches/' + batch.link + '/replace')
      .send({})
      .expect(204);
    await winner.get(claim).expect(404);
    expect((await batches())[0].remaining).toBe(0);
  });
  it('retains the license and consumed capacity through removal and link changes', async () => {
    const owner = await login(fixture.owner.email, 7);
    const member = await login(fixture.member.email, 8);
    const order = {
      course,
      teamId: fixture.organizationId,
      quantity: 2,
      requestId: randomUUIDv7(),
    };
    await member
      .post(path + '/orders/team')
      .send(order)
      .expect(403);
    await owner
      .post(path + '/orders/team')
      .send(order)
      .expect(204);
    const batch = async () =>
      (await owner.get(path + '/batches').expect(200)).body[0];
    const { link } = await batch();
    await member
      .post(path + '/claims/' + link)
      .send({})
      .expect(200);
    await owner
      .post('/api/auth/organization/remove-member')
      .send({
        organizationId: fixture.organizationId,
        memberIdOrEmail: fixture.member.email,
      })
      .expect(200);
    await owner
      .post(path + '/batches/' + link + '/disable')
      .send({})
      .expect(204);
    await owner
      .post(path + '/claims/' + link)
      .send({})
      .expect(410);
    await owner
      .post(path + '/batches/' + link + '/replace')
      .send({})
      .expect(204);
    const replacement = await batch();
    expect(replacement.link).not.toBe(link);
    expect(replacement.remaining).toBe(1);
    await member.get(path + '/' + course + '/lesson').expect(200);
    await member
      .post(path + '/claims/' + replacement.link)
      .send({})
      .expect(200);
    expect((await batch()).remaining).toBe(1);
  });
  it('consumes only one of two links raced by the same person', async () => {
    const owner = await login(fixture.owner.email, 5);
    const learner = await login(fixture.newcomer.email, 6);
    for (let i = 0; i < 2; i++)
      await owner
        .post(path + '/orders/team')
        .send({
          requestId: randomUUIDv7(),
          course,
          teamId: fixture.organizationId,
          quantity: 2,
        })
        .expect(204);
    const batches = async () =>
      (await owner.get(path + '/batches').expect(200)).body as {
        link: string;
        remaining: number;
      }[];
    await Promise.all(
      (await batches()).map((batch) =>
        learner
          .post(path + '/claims/' + batch.link)
          .send({})
          .expect(200),
      ),
    );
    expect((await batches()).reduce((a, b) => a + b.remaining, 0)).toBe(3);
    expect((await learner.get(path + '/library')).body).toEqual([{ course }]);
  });
});
