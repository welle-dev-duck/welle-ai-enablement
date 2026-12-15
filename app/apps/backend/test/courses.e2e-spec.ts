import { z } from 'zod';
import { pilotCatalog } from '../src/api/catalog/courses.hu.js';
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
  it('uses one private workspace for concurrent personal purchases without joining a team', async () => {
    const buyer = await login(fixture.newcomer.email, 61);
    await Promise.all(
      [course, 'ai-engineering-crash-course'].map((slug) =>
        buyer
          .post(path + '/orders/personal')
          .send({
            course: slug,
            catalogVersion: pilotCatalog.version,
            requestId: randomUUIDv7(),
          })
          .expect(204),
      ),
    );
    const receipts = (await buyer.get(path + '/orders').expect(200)).body;
    expect(receipts).toHaveLength(2);
    const workspace = z.uuidv7().parse(receipts[0].personalWorkspaceId);
    expect(receipts[1].personalWorkspaceId).toBe(workspace);
    await buyer.get('/api/auth/organization/list').expect(200, []);
    await buyer.get(path + '/batches').expect(403);
    const other = await login(fixture.owner.email, 62);
    await other
      .post(path + '/orders/personal')
      .send({
        course,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
      })
      .expect(204);
    const own = (await other.get(path + '/orders').expect(200)).body;
    expect(own).toHaveLength(1);
    expect(z.uuidv7().parse(own[0].personalWorkspaceId)).not.toBe(workspace);
    await other.get(path + '/batches').expect(200, []);
  });
  it('shows versioned Hungarian summaries without private lessons before login', async () => {
    const { body } = await request(app.app.getHttpServer())
      .get(path)
      .expect(200);
    expect(body).toMatchObject([
      {
        id: expect.any(String),
        version: pilotCatalog.version,
        slug: course,
        duration: '90–120 perc',
        lessonCount: 24,
        language: 'Magyar',
        prerequisite: 'Előismeret nélkül is elkezdheted.',
        price: 9900,
      },
      { slug: 'ai-engineering-crash-course', price: 30000, lessonCount: 61 },
    ]);
    for (const entry of body) z.uuidv7().parse(entry.id);
    expect(JSON.stringify(body)).not.toMatch(
      /lesson(?!Count)|answer|question|introduction|assessment|recordings|blocks|correct/i,
    );
  });

  it('rejects a missing private recording before publication', async () => {
    const invalid = structuredClone(pilotCatalog);
    invalid.version++;
    invalid.courses[1].lessons[60].narration!.recordings[0].asset =
      'missing.mp3';
    expect(await app.importCatalog(invalid)).toBe(false);
  });
  it('ignores a replay and keeps the working catalog when a revision is invalid', async () => {
    const before = await request(app.app.getHttpServer()).get(path).expect(200);
    expect(await app.importCatalog(pilotCatalog)).toBe(false);
    const broken = structuredClone(pilotCatalog);
    broken.version++;
    broken.courses[0].title = 'Nem publikálható';
    broken.courses[1].lessons[0].chapterId = randomUUIDv7();
    expect(await app.importCatalog(broken)).toBe(false);
    await request(app.app.getHttpServer()).get(path).expect(200, before.body);
  });

  it('keeps the previous release for invalid PostgreSQL text and duplicate UUID spellings', async () => {
    const before = await request(app.app.getHttpServer()).get(path).expect(200);
    const invalid = structuredClone(pilotCatalog);
    invalid.version++;
    invalid.courses[0].title = 'bad\u0000title';
    expect(await app.importCatalog(invalid)).toBe(false);
    const duplicate = structuredClone(pilotCatalog);
    duplicate.version++;
    const chapters = duplicate.courses[0].chapters;
    chapters[1].id = chapters[0].id.toUpperCase();
    expect(await app.importCatalog(duplicate)).toBe(false);
    await request(app.app.getHttpServer()).get(path).expect(200, before.body);
  });

  it('protects both lesson outlines and each structured lesson independently of team selection', async () => {
    const reader = await login(fixture.newcomer.email, 91);
    const other = await login(fixture.owner.email, 92);
    const summaries = (
      await request(app.app.getHttpServer()).get(path).expect(200)
    ).body;
    for (const entry of summaries) {
      const player = path + '/' + entry.id + '/player';
      await request(app.app.getHttpServer()).get(player).expect(401);
      await reader.get(player).expect(403);
      await reader
        .post(path + '/orders/personal')
        .send({
          course: entry.slug,
          catalogVersion: entry.version,
          requestId: randomUUIDv7(),
        })
        .expect(204);
      const lesson = (await reader.get(player).expect(200)).body;
      expect(lesson.outline.length).toBeGreaterThan(1);
      expect(lesson.blocks).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ kind: 'diagram' }),
          expect.objectContaining({ kind: 'explanation' }),
        ]),
      );
      expect(JSON.stringify(summaries)).not.toContain(lesson.blocks[0].text);
      expect(lesson.blocks[0].terms[0].definition.length).toBeGreaterThan(200);
      expect(JSON.stringify(summaries)).not.toContain(
        lesson.blocks[0].terms[0].definition,
      );
      expect(lesson).not.toHaveProperty('answer');
      const next = lesson.outline[1];
      const direct = player + '?lesson=' + next.id;
      await other.get(direct).expect(403);
      await request(app.app.getHttpServer()).get(direct).expect(401);
      expect((await reader.get(direct).expect(200)).body.id).toBe(next.id);
      await reader.get(player + '?lesson=' + randomUUIDv7()).expect(404);
    }
  });
  it('fulfills a personal purchase once and protects the lesson', async () => {
    const person = await login(fixture.newcomer.email, 1);
    const lesson = path + '/' + course + '/lesson';
    const input = {
      requestId: randomUUIDv7(),
      course,
      catalogVersion: pilotCatalog.version,
    };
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
  it('rolls back a failed grant and distinguishes disabled from exhausted previews', async () => {
    const owner = await login(fixture.owner.email, 81);
    const recipient = await login(fixture.newcomer.email, 82);
    await owner
      .post(path + '/orders/team')
      .send({
        requestId: randomUUIDv7(),
        course,
        catalogVersion: pilotCatalog.version,
        teamId: fixture.organizationId,
        quantity: 1,
      })
      .expect(204);
    const batch = async () =>
      (await owner.get(path + '/batches').expect(200)).body[0];
    const { link } = await batch();
    const claim = path + '/claims/' + link;
    await recipient.post(claim).send({ account: randomUUIDv7() }).expect(403);
    await database.pool.query(
      'ALTER TABLE course_license ADD CONSTRAINT simulate_failed_grant CHECK (false) NOT VALID',
    );
    try {
      await recipient.post(claim).send({}).expect(500);
    } finally {
      await database.pool.query(
        'ALTER TABLE course_license DROP CONSTRAINT simulate_failed_grant',
      );
    }
    await recipient.get(path + '/library').expect(200, []);
    expect((await batch()).remaining).toBe(1);
    await recipient.post(claim).send({}).expect(200);
    await recipient.get('/api/auth/organization/list').expect(200, []);
    expect((await owner.get(claim).expect(200)).body).toMatchObject({
      available: false,
      disabled: false,
    });
    await owner
      .post(path + '/batches/' + link + '/disable')
      .send({})
      .expect(204);
    expect((await owner.get(claim).expect(200)).body).toMatchObject({
      available: false,
      disabled: true,
    });
    await recipient.post(claim).send({}).expect(200);
    expect((await batch()).remaining).toBe(0);
    for (const [actor, subject] of [
      [owner, 'Sikeres vásárlás'],
      [recipient, 'A kurzusod elérhető'],
    ] as const) {
      expect(
        (await actor.get(path + '/notices').expect(200)).body.data,
      ).toMatchObject([{ subject }]);
    }
  });
  it('guards billing and prevents two accounts from claiming the last seat', async () => {
    const owner = await login(fixture.owner.email, 2);
    const outsider = await login(fixture.outsider.email, 3);
    const other = await login(fixture.newcomer.email, 4);
    const input = {
      requestId: randomUUIDv7(),
      course,
      catalogVersion: pilotCatalog.version,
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
      catalogVersion: pilotCatalog.version,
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
          catalogVersion: pilotCatalog.version,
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
    const library = (await learner.get(path + '/library')).body;
    expect(library).toEqual([{ course, licenseId: expect.any(String) }]);
    z.uuidv7().parse(library[0].licenseId);
  });
  it('records one receipt and one batch for simultaneous confirmations and rejects a different cart', async () => {
    const buyer = await login(fixture.owner.email, 63);
    const input = {
      requestId: randomUUIDv7(),
      course,
      catalogVersion: pilotCatalog.version,
      teamId: fixture.organizationId,
      quantity: 3,
    };
    const submit = () => buyer.post(path + '/orders/team').send(input);
    await Promise.all([submit().expect(204), submit().expect(204)]);
    await buyer
      .post(path + '/orders/team')
      .send({ ...input, requestId: input.requestId.toUpperCase() })
      .expect(204);
    await buyer
      .post(path + '/orders/team')
      .send({ ...input, quantity: 4 })
      .expect(409);
    await buyer
      .post(path + '/orders/personal')
      .send({
        course,
        catalogVersion: pilotCatalog.version,
        requestId: input.requestId,
      })
      .expect(409);
    const orders = (await buyer.get(path + '/orders').expect(200)).body;
    expect(orders).toMatchObject([
      {
        requestId: input.requestId,
        status: 'completed',
        buyerEmail: fixture.owner.email,
        teamName: 'Test Workshop',
        courseTitle: 'LLM-ek és AI-harness-ek',
        quantity: 3,
        unitPrice: 9900,
        currency: 'HUF',
        total: 29700,
      },
    ]);
    const batches = (await buyer.get(path + '/batches').expect(200)).body;
    expect(batches).toMatchObject([{ orderId: orders[0].id, remaining: 3 }]);
    expect(orders[0].fulfillmentId).toBe(batches[0].orderId);
    const lookup = path + '/orders/receipt/' + input.requestId;
    await buyer.get(lookup).expect(200, orders[0]);
    const unrelated = await login(fixture.outsider.email, 87);
    await unrelated.get(lookup).expect(404);
    expect(
      (await buyer.get(path + '/orders/history').expect(200)).body.data,
    ).toEqual(orders);
    await buyer.get(path + '/library').expect(200, []);
  });
  it('records unsuccessful simulations without grants and cannot replay them as paid', async () => {
    const buyer = await login(fixture.owner.email, 64);
    for (const outcome of ['failed', 'canceled']) {
      const requestId = randomUUIDv7();
      const input = {
        requestId,
        course,
        catalogVersion: pilotCatalog.version,
        outcome,
      };
      const team = outcome === 'canceled';
      const endpoint = path + '/orders/' + (team ? 'team' : 'personal');
      const terms = team
        ? { ...input, teamId: fixture.organizationId, quantity: 8 }
        : input;
      await buyer.post(endpoint).send(terms).expect(204);
      await buyer.post(endpoint).send(terms).expect(204);
      await buyer
        .post(endpoint)
        .send({ ...terms, outcome: 'completed' })
        .expect(409);
      expect(
        (await buyer.get(path + '/orders').expect(200)).body,
      ).toContainEqual(
        expect.objectContaining({
          requestId,
          status: outcome,
          fulfillmentId: null,
        }),
      );
    }
    await buyer.get(path + '/library').expect(200, []);
    await buyer.get(path + '/batches').expect(200, []);
    await buyer.get(path + '/' + course + '/lesson').expect(403);
  });
  it('lets an admin request places but only the current team owner can fill the request once', async () => {
    const owner = await login(fixture.owner.email, 70);
    const manager = await login(fixture.member.email, 71);
    const other = await login(fixture.outsider.email, 72);
    const teamId = fixture.organizationId;
    const requests = path + '/orders/requests';
    const order = path + '/orders/team';
    const terms = {
      course,
      teamId,
      quantity: 4,
      catalogVersion: pilotCatalog.version,
      requestId: randomUUIDv7(),
    };
    await manager.post(requests).send(terms).expect(403);
    const members = (
      await owner
        .get('/api/auth/organization/list-members?organizationId=' + teamId)
        .expect(200)
    ).body.members;
    const memberId = members.find(
      (row: { userId: string }) => row.userId === fixture.member.id,
    ).id;
    const role = (role: string) =>
      owner
        .post('/api/auth/organization/update-member-role')
        .send({ memberId, role, organizationId: teamId })
        .expect(200);
    await role('admin');
    await manager
      .post(requests)
      .send({ ...terms, requestId: terms.requestId.toUpperCase() })
      .expect(204);
    await manager.post(requests).send(terms).expect(204);
    await manager.post(order).send(terms).expect(403);
    await manager.get(order).expect(403);
    const pending = (await owner.get(requests).expect(200)).body.data;
    expect(pending).toMatchObject([{ course, quantity: 4 }]);
    expect((await other.get(requests).expect(200)).body.data).toEqual([]);
    await role('member');
    await manager
      .post(requests)
      .send({ ...terms, requestId: randomUUIDv7() })
      .expect(403);
    const cart = {
      ...terms,
      requestId: randomUUIDv7(),
      seatRequestId: pending[0].id,
    };
    await other
      .post(order)
      .send({ ...cart, teamId: fixture.otherOrganizationId })
      .expect(404);
    await owner
      .post(order)
      .send({ ...cart, quantity: 5 })
      .expect(409);
    await owner.post(order).send(cart).expect(204);
    await owner.post(order).send(cart).expect(204);
    await owner
      .post(order)
      .send({ ...cart, requestId: randomUUIDv7() })
      .expect(409);
    expect((await owner.get(requests).expect(200)).body.data).toEqual([]);
    expect((await owner.get(order).expect(200)).body.data).toMatchObject([
      { courseTitle: 'LLM-ek és AI-harness-ek', quantity: 4, total: 39600 },
    ]);
    expect((await other.get(order).expect(200)).body.data).toEqual([]);
    expect((await owner.get(path + '/batches').expect(200)).body).toMatchObject(
      [{ remaining: 4 }],
    );
    await app.flushJobs();
    const connection = await database.pool.connect();
    try {
      await connection.query('BEGIN');
      await connection.query('DELETE FROM "user" WHERE id=$1', [
        fixture.member.id,
      ]);
      expect(
        (
          await connection.query(
            'SELECT requester_id FROM course_seat_request WHERE id=$1',
            [cart.seatRequestId],
          )
        ).rows,
      ).toEqual([{ requester_id: null }]);
      await connection.query('DELETE FROM organization WHERE id=$1', [teamId]);
      expect(
        (
          await connection.query(
            'SELECT id FROM course_seat_request WHERE id=$1',
            [cart.seatRequestId],
          )
        ).rowCount,
      ).toBe(0);
      expect(
        (
          await connection.query(
            'SELECT team_id,seat_request_id FROM course_order WHERE request_id=$1',
            [cart.requestId],
          )
        ).rows,
      ).toEqual([{ team_id: null, seat_request_id: null }]);
    } finally {
      await connection.query('ROLLBACK');
      connection.release();
    }
  });
  it('rejects a payment if the owner loses authority while checkout is waiting', async () => {
    const buyer = await login(fixture.owner.email, 86);
    const client = await database.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT id FROM organization WHERE id=$1 FOR UPDATE', [
        fixture.organizationId,
      ]);
      const payment = buyer
        .post(path + '/orders/team')
        .send({
          course,
          teamId: fixture.organizationId,
          requestId: randomUUIDv7(),
          catalogVersion: pilotCatalog.version,
          quantity: 1,
        })
        .then((res) => res.status);
      await expect
        .poll(
          async () =>
            (
              await client.query(
                'SELECT pid FROM pg_stat_activity WHERE pg_backend_pid()=ANY(pg_blocking_pids(pid))',
              )
            ).rowCount,
        )
        .toBeGreaterThan(0);
      await client.query(
        "UPDATE member SET role='member' WHERE organization_id=$1 AND user_id=$2",
        [fixture.organizationId, fixture.owner.id],
      );
      await client.query('COMMIT');
      expect(await payment).toBe(403);
      await buyer.get(path + '/orders').expect(200, []);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
  });
  it('rejects a checkout from a stale browser tab after the buyer changes active teams', async () => {
    const agent = request
      .agent(app.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.23.0.73');
    const loginResult = await signInWithOtp(agent, fixture.owner.email, app);
    const previous = loginResult
      .get('Set-Cookie')!
      .map((cookie) => cookie.split(';')[0])
      .join('; ');
    const team = await agent
      .post('/api/auth/organization/create')
      .send({
        name: 'Temporary second team',
        country: 'HU',
        slug: 'second-' + fixture.id,
      })
      .expect(200);
    try {
      await agent
        .post('/api/auth/organization/set-active')
        .send({ organizationId: team.body.id })
        .expect(200);
      const input = {
        requestId: randomUUIDv7(),
        course,
        quantity: 3,
        catalogVersion: pilotCatalog.version,
        teamId: fixture.organizationId,
      };
      const attempt = await request(app.app.getHttpServer())
        .post(path + '/orders/team')
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('Cookie', previous)
        .send(input);
      expect([403, 409]).toContain(attempt.status);
      await agent
        .post(path + '/orders/team')
        .send(input)
        .expect(409);
      await agent.get(path + '/orders').expect(200, []);
    } finally {
      await database.pool.query('DELETE FROM organization WHERE id=$1', [
        team.body.id,
      ]);
    }
  });
  it('rejects checkout when the displayed catalog has been replaced', async () => {
    const buyer = await login(fixture.owner.email, 9);
    const paid = {
      course,
      requestId: randomUUIDv7(),
      catalogVersion: pilotCatalog.version,
    };
    await buyer
      .post(path + '/orders/personal')
      .send(paid)
      .expect(204);
    const receipt = (await buyer.get(path + '/orders').expect(200)).body;
    expect(receipt[0].fulfillmentId).toBe(
      (await buyer.get(path + '/library').expect(200)).body[0].licenseId,
    );
    const changed = structuredClone(pilotCatalog);
    changed.version++;
    changed.courses[0].price = 10900;
    expect(await app.importCatalog(changed)).toBe(true);
    const newBuyer = await login(fixture.newcomer.email, 65);
    await newBuyer
      .post(path + '/orders/personal')
      .send({
        course,
        requestId: randomUUIDv7(),
        catalogVersion: pilotCatalog.version,
      })
      .expect(409);
    await newBuyer.get(path + '/orders').expect(200, []);
    await buyer
      .post(path + '/orders/personal')
      .send(paid)
      .expect(204);
    await buyer
      .post(path + '/orders/personal')
      .send({ ...paid, catalogVersion: changed.version })
      .expect(409);
    await buyer.get(path + '/orders').expect(200, receipt);
    await buyer
      .post(path + '/orders/personal')
      .send({
        ...paid,
        catalogVersion: changed.version,
        requestId: randomUUIDv7(),
      })
      .expect(409);
    await buyer.get(path + '/orders').expect(200, receipt);
  });
  it('restricts team reporting to current members funded by this team', async () => {
    const owner = await login(fixture.owner.email, 131),
      member = await login(fixture.member.email, 132),
      outsider = await login(fixture.outsider.email, 133);
    const url = path + '/reports';
    const [offer] = (await owner.get(path).expect(200)).body;
    const [intro, engineering] = pilotCatalog.courses;
    await member.get(url).expect(403);
    await request(app.app.getHttpServer()).get(url).expect(401);
    await owner
      .post(path + '/orders/team')
      .send({
        teamId: fixture.organizationId,
        course,
        quantity: 5,
        requestId: randomUUIDv7(),
        catalogVersion: offer.version,
      })
      .expect(204);
    const link = (await owner.get(path + '/batches')).body[0].link;
    for (const person of [member, outsider])
      await person
        .post(path + '/claims/' + link)
        .send({})
        .expect(200);
    await member
      .post(path + '/orders/personal')
      .send({
        course: engineering.slug,
        requestId: randomUUIDv7(),
        catalogVersion: offer.version,
      })
      .expect(204);
    const before = (await owner.get(url).expect(200)).body;
    expect(before.seats).toEqual({ purchased: 5, claimed: 2, remaining: 3 });
    expect(before.data).toHaveLength(1);
    expect(before.data[0]).toMatchObject({
      email: fixture.member.email,
      course: intro.title,
      status: 'new',
      lastActivity: null,
    });
    await member
      .put(path + '/' + intro.id + '/progress')
      .send({ lesson: intro.lessons[0].id, position: 1, complete: true })
      .expect(200);
    const active = (
      await owner.get(url + '?status=started&course=' + intro.id).expect(200)
    ).body;
    await owner
      .get(url + '/csv?expectedTeam=' + fixture.otherOrganizationId)
      .expect(409);
    await owner
      .get(url + '/csv?expectedTeam=' + fixture.organizationId)
      .expect(200);
    const csvFile = await owner.get(url + '/csv?status=started').expect(200);
    expect(csvFile.text).toContain(fixture.member.email);
    expect(csvFile.text).not.toContain(fixture.outsider.email);
    await database.pool.query('update "user" set email=$2 where id=$1', [
      fixture.member.id,
      '=x;"@example.test',
    ]);
    const unsafe = await owner.get(url + '/csv').expect(200);
    expect(unsafe.text).toContain(`"'=x;""@example.test"`);
    await database.pool.query('update "user" set email=$2 where id=$1', [
      fixture.member.id,
      fixture.member.email,
    ]);
    expect(active.data).toEqual([
      {
        id: expect.any(String),
        email: fixture.member.email,
        course: intro.title,
        status: 'started',
        progress: 4,
        lastActivity: expect.any(String),
        completedAt: null,
      },
    ]);
    expect((await owner.get(url + '?status=completed')).body.data).toEqual([]);
    expect(
      (await owner.get(url + '?course=' + engineering.id)).body.data,
    ).toEqual([]);
    expect((await outsider.get(url)).body.data).toEqual([]);
    await owner.get(url + '?teamId=' + fixture.otherOrganizationId).expect(400);
    await owner
      .post('/api/auth/organization/remove-member')
      .send({
        organizationId: fixture.organizationId,
        memberIdOrEmail: fixture.member.email,
      })
      .expect(200);
    const after = (await owner.get(url).expect(200)).body;
    expect(after.data).toEqual([]);
    expect(after.seats).toEqual(before.seats);
    const csv = url + '/csv';
    const empty = await owner
      .get(csv)
      .expect(200)
      .expect('Content-Type', /text\/csv/);
    expect(empty.text.trim().split('\n')).toHaveLength(1);
    expect(empty.text).not.toContain(fixture.member.email);
    await owner.get(csv + '?teamId=' + fixture.otherOrganizationId).expect(400);
    await database.pool.query(
      "update member set role='member' where user_id=$1",
      [fixture.owner.id],
    );
    await owner.get(csv).expect(403);
  });
});
