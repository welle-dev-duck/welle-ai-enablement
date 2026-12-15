import { pilotCatalog } from '../src/api/catalog/courses.hu.js';
import { randomUUIDv7 } from 'node:crypto';
import request from 'supertest';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Staff operations', () => {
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

  const staff = path + '/staff';
  async function promote(person: string, role: string) {
    await database.pool.query(
      'insert into staff_permission(user_id,role) values($1,$2)',
      [person, role],
    );
  }
  it('guards the staff console and replaces a batch link without exposing the secret or losing claims', async () => {
    const buyer = await login(fixture.owner.email, 1),
      support = await login(fixture.newcomer.email, 2),
      learner = await login(fixture.member.email, 3);
    await buyer.get(staff).expect(403);
    await buyer
      .post(path + '/orders/team')
      .send({
        course,
        quantity: 3,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
        teamId: fixture.organizationId,
      })
      .expect(204);
    const batch = async () => (await buyer.get(path + '/batches')).body[0];
    const { orderId, link } = await batch();
    await learner
      .post(path + '/claims/' + link)
      .send({})
      .expect(200);
    await promote(fixture.newcomer.id, 'support');
    await support.get(staff).expect(200, { role: 'support' });
    const details = (
      await support
        .get(staff + '/lookup')
        .query({ email: fixture.owner.email })
        .expect(200)
    ).body;
    expect(details.orders.data[0]).toMatchObject({
      id: orderId,
      remaining: 2,
      team: 'Test Workshop',
    });
    expect(JSON.stringify(details)).not.toContain(link);
    const personal = (
      await support
        .get(staff + '/lookup')
        .query({ email: fixture.member.email })
        .expect(200)
    ).body;
    expect(personal.claims).toMatchObject([{ orderId }]);
    expect(JSON.stringify(personal)).not.toMatch(
      /answers|notes|progress|attempt/i,
    );
    const replace = staff + '/replace/' + orderId;
    await buyer.post(replace).send({}).expect(403);
    const fresh = (await support.post(replace).send({}).expect(201)).body;
    expect(fresh.link).not.toBe(link);
    await learner.get(path + '/claims/' + link).expect(404);
    expect(await batch()).toMatchObject({ link: fresh.link, remaining: 2 });
    await learner
      .get(path + '/' + pilotCatalog.courses[0].id + '/player')
      .expect(200);
    const audit = (await support.get(staff + '/audit').expect(200)).body;
    expect(audit.data[0]).toMatchObject({
      actor: fixture.newcomer.id,
      target: orderId,
      action: 'link.replace',
      outcome: 'success',
      createdAt: expect.any(String),
    });
    expect(JSON.stringify(audit)).not.toContain(fresh.link);
    expect(JSON.stringify(audit)).not.toContain(link);
    await support.get('/api/auth/organization/list').expect(200, []);
  });
  it('revokes staff access immediately and restores suspended buyers without losing licenses', async () => {
    const admin = await login(fixture.outsider.email, 11),
      agent = await login(fixture.newcomer.email, 12),
      buyer = await login(fixture.owner.email, 13);
    await promote(fixture.outsider.id, 'super');
    const change = (person: typeof admin, userId: string, action: string) =>
      person.post(staff + '/access').send({ userId, action });
    await change(admin, fixture.newcomer.id, 'support').expect(204);
    await agent.get(staff).expect(200);
    await change(agent, fixture.newcomer.id, 'super').expect(403);
    await change(agent, fixture.owner.id, 'suspend').expect(403);
    await change(admin, fixture.outsider.id, 'revoke').expect(409);
    await change(admin, fixture.newcomer.id, 'revoke').expect(204);
    await agent.get(staff).expect(403);
    const fresh = await login(fixture.newcomer.email, 14);
    await fresh.get(staff).expect(403);
    await buyer
      .post(path + '/orders/personal')
      .send({
        course,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
      })
      .expect(204);
    const previous = (await buyer.get(path + '/library').expect(200)).body;
    await change(admin, fixture.owner.id, 'suspend').expect(204);
    await buyer.get(path + '/library').expect(401);
    await change(admin, fixture.owner.id, 'restore').expect(204);
    const restored = await login(fixture.owner.email, 15);
    await restored.get(path + '/library').expect(200, previous);
    expect((await restored.get(path + '/orders')).body).toHaveLength(1);
    const events = (await admin.get(staff + '/audit')).body.data.filter(
      (e: { actor: string }) => e.actor === fixture.outsider.id,
    );
    expect(events.map((e: { action: string }) => e.action)).toEqual(
      expect.arrayContaining([
        'access.support',
        'access.revoke',
        'access.suspend',
        'access.restore',
      ]),
    );
  });
  it('grants complimentary access once without a paid receipt or a team charge', async () => {
    const admin = await login(fixture.outsider.email, 21),
      support = await login(fixture.newcomer.email, 22),
      owner = await login(fixture.owner.email, 23),
      learner = await login(fixture.member.email, 24);
    await promote(fixture.outsider.id, 'super');
    await promote(fixture.newcomer.id, 'support');
    const input = {
      userId: fixture.member.id,
      courseId: pilotCatalog.courses[0].id,
      reason: 'Ösztöndíj',
    };
    const grant = (actor: typeof admin) =>
      actor.post(staff + '/grant').send(input);
    await grant(owner).expect(403);
    await grant(support).expect(403);
    await admin
      .post(staff + '/grant')
      .send({ ...input, reason: ' ' })
      .expect(400);
    await Promise.all([grant(admin).expect(204), grant(admin).expect(204)]);
    expect((await learner.get(path + '/library')).body).toHaveLength(1);
    await learner.get(path + '/' + input.courseId + '/player').expect(200);
    await learner.get(path + '/orders').expect(200, []);
    await owner.get(path + '/batches').expect(200, []);
    expect((await owner.get(path + '/reports')).body.data).toEqual([]);
    const grants = await database.pool.query(
      'select order_id,granted_by,grant_reason from course_license where learner_id=$1',
      [input.userId],
    );
    expect(grants.rows).toEqual([
      {
        order_id: null,
        granted_by: fixture.outsider.id,
        grant_reason: input.reason,
      },
    ]);
    const events = (await admin.get(staff + '/audit')).body.data.filter(
      (e: { actor: string }) => e.actor === fixture.outsider.id,
    );
    expect(events.map((e: { outcome: string }) => e.outcome)).toEqual([
      'existing',
      'success',
    ]);
  });
  it('previews private publication, preserves owned access and uses changed prices only on new orders', async () => {
    const admin = await login(fixture.outsider.email, 31),
      support = await login(fixture.newcomer.email, 32),
      buyer = await login(fixture.owner.email, 33),
      other = await login(fixture.member.email, 34);
    await promote(fixture.outsider.id, 'super');
    await promote(fixture.newcomer.id, 'support');
    const url = staff + '/catalog';
    const purchase = (actor: typeof buyer, version: number) =>
      actor
        .post(path + '/orders/personal')
        .send({ course, catalogVersion: version, requestId: randomUUIDv7() });
    await purchase(buyer, pilotCatalog.version).expect(204);
    await support.get(url).expect(403);
    const [intro, engineering] = (await admin.get(url).expect(200)).body;
    expect(intro).toMatchObject({
      listed: true,
      price: 9900,
      contentVersion: pilotCatalog.version,
    });
    const config = {
      courseId: intro.id,
      version: intro.version,
      price: 14900,
      listed: false,
    };
    await support.post(url).send(config).expect(403);
    await admin
      .post(url)
      .send({ ...config, courseId: engineering.id, public: true })
      .expect(400);
    await buyer
      .post(path + '/orders/team')
      .send({
        course,
        catalogVersion: intro.version,
        quantity: 2,
        teamId: fixture.organizationId,
        requestId: randomUUIDv7(),
      })
      .expect(204);
    await admin.post(url).send(config).expect(204);
    const [batch] = (await buyer.get(path + '/batches').expect(200)).body;
    expect(batch).toMatchObject({
      courseId: intro.id,
      title: intro.title,
      remaining: 2,
    });
    await support
      .post(path + '/claims/' + batch.link)
      .send({})
      .expect(200);
    expect((await support.get(path + '/library/offers')).body[0].title).toBe(
      intro.title,
    );
    expect(await app.importCatalog(pilotCatalog)).toBe(false);
    for (const client of [other, buyer, request(app.app.getHttpServer())])
      expect(
        (await client.get(path).expect(200)).body.map(
          (c: { slug: string }) => c.slug,
        ),
      ).not.toContain(course);
    await buyer.get(path + '/' + intro.id + '/player').expect(200);
    expect((await buyer.get(path + '/library/offers')).body[0].slug).toBe(
      course,
    );
    await other.get(path + '/library/offers').expect(200, []);
    await purchase(other, intro.version).expect(404);
    await admin.post(url).send(config).expect(409);
    const [current] = (await admin.get(url)).body;
    await admin
      .post(url)
      .send({ ...config, version: current.version, listed: true })
      .expect(204);
    const [offer] = (await other.get(path)).body;
    await purchase(other, intro.version).expect(409);
    await purchase(other, offer.version).expect(204);
    expect((await buyer.get(path + '/orders')).body[0].unitPrice).toBe(9900);
    expect((await other.get(path + '/orders')).body[0].unitPrice).toBe(14900);
    expect((await admin.get(staff + '/audit')).body.data[0].action).toBe(
      'catalog.update',
    );
  });
});
