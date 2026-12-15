import { randomUUIDv7 } from 'node:crypto';
import { signInWithOtp } from './support/email-otp.js';
import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Organization member activity HTTP journey', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
  let ownerClient = 20;
  let fixture: TestFixture;
  let owner: ReturnType<typeof request.agent>;
  beforeAll(async () => {
    database = await new TestDatabase().start();
    application = await createTestApplication(database);
    await application.app.init();
  }, 60000);
  beforeEach(async () => {
    fixture = await database.seed();
    owner = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.22.0.' + ownerClient++);
    await signInWithOtp(owner, fixture.owner.email, application);
  });
  afterEach(async () => {
    await application.flushJobs();
    await database.cleanup(fixture.id);
  });
  afterAll(async () => {
    await application?.close();
    await database?.close();
  });
  it('shows organization-scoped profiles and historical work activity, and records access changes without granting member administration', async () => {
    const members = await owner
      .get(
        `/api/auth/organization/list-members?organizationId=${fixture.organizationId}&limit=5&offset=0`,
      )
      .expect(200);
    const ownerMember = members.body.members.find(
      (member: { userId: string }) => member.userId === fixture.owner.id,
    );
    const otherMember = members.body.members.find(
      (member: { userId: string }) => member.userId === fixture.member.id,
    );
    const detail = await owner
      .get(
        `/api/auth/organization/list-members?organizationId=${fixture.organizationId}&filterField=id&filterOperator=eq&filterValue=${ownerMember.id}&limit=1`,
      )
      .expect(200);
    expect(detail.body.members).toHaveLength(1);
    expect(detail.body.members[0]).toMatchObject({
      id: ownerMember.id,
      userId: fixture.owner.id,
      user: { email: fixture.owner.email },
      role: 'owner',
    });
    await owner.get(`/api/organizations/members/${ownerMember.id}`).expect(404);
    await owner.get(`/api/team/members/${ownerMember.id}/activity`).expect(404);
    const quote = await owner
      .post('/api/quotes')
      .send({ title: 'Historical member work' })
      .expect(201);
    await owner
      .delete(`/api/quotes/${quote.body.id}`)
      .send({ version: quote.body.version })
      .expect(200);
    const activity = await owner
      .get(`/api/organizations/members/${ownerMember.id}/activity?search=quote`)
      .expect(200);
    expect(
      activity.body.data.map((event: { action: string }) => event.action),
    ).toEqual(['quote.deleted', 'quote.created']);
    expect(
      activity.body.data.every(
        (event: { quoteId: string | null }) => event.quoteId === null,
      ),
    ).toBe(true);
    await owner
      .post('/api/auth/organization/update-member-role')
      .send({
        memberId: otherMember.id,
        role: 'admin',
        organizationId: fixture.organizationId,
      })
      .expect(200);
    const access = await owner
      .get(`/api/organizations/members/${otherMember.id}/activity`)
      .expect(200);
    expect(access.body.data).toMatchObject([
      { action: 'member.role.changed', target: 'admin' },
    ]);
    await owner
      .post('/api/auth/organization/update-member-role')
      .send({
        memberId: otherMember.id,
        role: 'member',
        organizationId: fixture.organizationId,
      })
      .expect(200);
    const member = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.22.0.2');
    await signInWithOtp(member, fixture.member.email, application);
    await member
      .post('/api/auth/organization/update-member-role')
      .send({
        memberId: ownerMember.id,
        role: 'member',
        organizationId: fixture.organizationId,
      })
      .expect(403);
    const foreign = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.22.0.3');
    await signInWithOtp(foreign, fixture.outsider.email, application);
    await foreign
      .get(`/api/organizations/members/${ownerMember.id}/activity`)
      .expect(404);
  });
  it('logs invitations, rejects canceled links and grants access only after the matching account accepts', async () => {
    const members = await owner
      .get(
        `/api/auth/organization/list-members?organizationId=${fixture.organizationId}&limit=5`,
      )
      .expect(200);
    const ownerMember = members.body.members.find(
      (member: { userId: string }) => member.userId === fixture.owner.id,
    );
    const outsider = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.22.0.4');
    await signInWithOtp(outsider, fixture.outsider.email, application);
    const canceled = await owner
      .post('/api/auth/organization/invite-member')
      .send({
        organizationId: fixture.organizationId,
        email: fixture.outsider.email,
        role: 'member',
      })
      .expect(200);
    await application.flushJobs();
    expect(
      application.emails.some(
        (message) =>
          message.to === fixture.outsider.email &&
          message.text.includes('/auth/invitation/' + canceled.body.id),
      ),
    ).toBe(true);
    await owner
      .post('/api/auth/organization/cancel-invitation')
      .send({ invitationId: canceled.body.id })
      .expect(200);
    const refused = await outsider
      .post('/api/auth/organization/accept-invitation')
      .send({ invitationId: canceled.body.id });
    expect(refused.status).toBe(400);
    await outsider
      .get(`/api/organizations/members/${ownerMember.id}/activity`)
      .expect(404);
    const invitation = await owner
      .post('/api/auth/organization/invite-member')
      .send({
        organizationId: fixture.organizationId,
        email: fixture.outsider.email,
        role: 'member',
      })
      .expect(200);
    await outsider
      .post('/api/auth/organization/accept-invitation')
      .send({ invitationId: invitation.body.id })
      .expect(200);
    await outsider
      .post('/api/auth/organization/set-active')
      .send({ organizationId: fixture.organizationId })
      .expect(200);
    await outsider
      .get(`/api/organizations/members/${ownerMember.id}/activity`)
      .expect(200);
    const acceptedMembers = await owner
      .get(
        `/api/auth/organization/list-members?organizationId=${fixture.organizationId}&limit=5`,
      )
      .expect(200);
    const joined = acceptedMembers.body.members.find(
      (member: { userId: string }) => member.userId === fixture.outsider.id,
    );
    const joining = await owner
      .get(`/api/organizations/members/${joined.id}/activity`)
      .expect(200);
    expect(joining.body.data).toMatchObject([{ action: 'member.joined' }]);
    const audit = await owner
      .get(
        `/api/organizations/members/${ownerMember.id}/activity?search=invitation.canceled`,
      )
      .expect(200);
    expect(audit.body.data).toMatchObject([
      { action: 'invitation.canceled', target: fixture.outsider.email },
    ]);
    await owner
      .post('/api/auth/organization/update-member-role')
      .send({
        memberId: ownerMember.id,
        organizationId: fixture.organizationId,
        role: 'member',
      })
      .expect(400);
    await owner
      .post('/api/auth/organization/remove-member')
      .send({
        organizationId: fixture.organizationId,
        memberIdOrEmail: joined.id,
      })
      .expect(200);
    await outsider
      .get(`/api/organizations/members/${ownerMember.id}/activity`)
      .expect(403);
  });
  async function login(email: string, client: number) {
    const agent = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.22.1.' + client);
    await signInWithOtp(agent, email, application);
    return agent;
  }
  it('reserves administrator invitations to owners and verifies recipients and expiry', async () => {
    const admin = await login(fixture.member.email, 5);
    const guest = await login(fixture.outsider.email, 6);
    const invite = (actor: typeof owner, role: string) =>
      actor.post('/api/auth/organization/invite-member').send({
        organizationId: fixture.organizationId,
        email: fixture.outsider.email,
        role,
      });
    const accept = (actor: typeof owner, id: string) =>
      actor
        .post('/api/auth/organization/accept-invitation')
        .send({ invitationId: id });
    await invite(admin, 'member').expect(403);
    await database.pool.query(
      "update member set role='admin' where user_id=$1",
      [fixture.member.id],
    );
    await invite(admin, 'admin').expect(403);
    await invite(owner, 'owner').expect(403);
    await database.pool.query(
      "ALTER TABLE course_notice ADD CONSTRAINT stop_invite CHECK (outcome NOT LIKE 'invitation:%') NOT VALID",
    );
    try {
      expect((await invite(admin, 'member')).status).toBeGreaterThanOrEqual(
        400,
      );
    } finally {
      await database.pool.query(
        'ALTER TABLE course_notice DROP CONSTRAINT stop_invite',
      );
    }
    expect(
      (
        await database.pool.query(
          "select id from invitation where email=$1 and status='pending'",
          [fixture.outsider.email],
        )
      ).rows,
    ).toHaveLength(0);
    const first = await invite(admin, 'member').expect(200);
    await database.pool.query(
      "update invitation set expires_at=now()-interval '1 day' where id=$1",
      [first.body.id],
    );
    expect((await accept(guest, first.body.id)).status).toBeGreaterThanOrEqual(
      400,
    );
    const invitation = await invite(owner, 'admin').expect(200);
    expect(
      (await accept(admin, invitation.body.id)).status,
    ).toBeGreaterThanOrEqual(400);
    await accept(guest, invitation.body.id).expect(200);
    expect(
      (await accept(guest, invitation.body.id)).status,
    ).toBeGreaterThanOrEqual(400);
    expect(
      (
        await database.pool.query(
          'select role from member where user_id=$1 order by role',
          [fixture.outsider.id],
        )
      ).rows,
    ).toEqual([{ role: 'admin' }, { role: 'owner' }]);
    await guest.get('/api/courses/library').expect(200, []);
  });
  it('serializes competing invitations and applications for the last team place', async () => {
    const guest = await login(fixture.newcomer.email, 186),
      applicant = await login(fixture.outsider.email, 187);
    const team = fixture.organizationId;
    const root = '/api/courses/joins';
    const invite = () =>
      owner
        .post('/api/auth/organization/invite-member')
        .send({
          email: fixture.newcomer.email,
          organizationId: team,
          role: 'member',
        })
        .expect(200);
    const {
      body: { id: invitationId },
    } = await invite();
    expect((await invite()).body.id).toBe(invitationId);
    await application.flushJobs();
    expect(
      application.emails.filter((m) => m.text.includes(invitationId)),
    ).toHaveLength(1);
    const {
      body: { code },
    } = await owner.post(root + '/code').expect(201);
    await applicant.post(root).send({ code }).expect(204);
    const requestId = (await applicant.get(root)).body.data[0].id;
    const ids = Array.from({ length: 97 }, () => randomUUIDv7());
    try {
      await database.pool.query(
        `insert into "user"(id,name,email) select val,'Test',val || '@test.invalid' from unnest($1::text[]) val`,
        [ids],
      );
      await database.pool.query(
        `insert into member(id,organization_id,user_id,role,created_at) select id,$1,person,'member',now() from unnest($2::text[],$3::text[]) as t(id,person)`,
        [team, ids.map(() => randomUUIDv7()), ids],
      );
      const responses = await Promise.all([
        guest
          .post('/api/auth/organization/accept-invitation')
          .send({ invitationId }),
        owner.post(root + '/' + requestId).send({ approve: true }),
      ]);
      expect(responses.filter((r) => r.status < 300)).toHaveLength(1);
      expect(
        (
          await database.pool.query(
            'select count(*)::int as n from member where organization_id=$1',
            [team],
          )
        ).rows[0].n,
      ).toBe(100);
    } finally {
      await database.pool.query('delete from "user" where id=any($1::text[])', [
        ids,
      ]);
    }
  });
  it('scopes join requests, deduplicates retries and serializes opposing decisions', async () => {
    const guest = await login(fixture.newcomer.email, 7),
      member = await login(fixture.member.email, 8),
      other = await login(fixture.outsider.email, 9);
    const root = '/api/courses/joins';
    const {
      body: { code },
    } = await owner.post(root + '/code').expect(201);
    await member.post(root + '/code').expect(403);
    await member.get(root + '/team').expect(403);
    await guest.post(root).send({ code: 'no' }).expect(400);
    await guest.post(root).send({ code: fixture.organizationId }).expect(404);
    const submit = () => guest.post(root).send({ code }).expect(204);
    await Promise.all([submit(), submit()]);
    const inbox = '/api/courses/notices';
    expect((await owner.get(inbox)).body.data).toMatchObject([
      { subject: 'Új csatlakozási kérelem' },
    ]);
    for (const account of [member, other, guest])
      expect((await account.get(inbox)).body.data).toEqual([]);
    const mine = await guest.get(root).expect(200);
    expect(mine.body.data).toHaveLength(1);
    const id = mine.body.data[0].id;
    const act = (actor: typeof owner, approve: boolean) =>
      actor.post(root + '/' + id).send({ approve });
    await act(member, true).expect(403);
    await act(other, true).expect(404);
    await database.pool.query(
      "ALTER TABLE course_notice ADD CONSTRAINT stop_decision CHECK (outcome NOT LIKE 'decision:%') NOT VALID",
    );
    try {
      await act(owner, true).expect(500);
    } finally {
      await database.pool.query(
        'ALTER TABLE course_notice DROP CONSTRAINT stop_decision',
      );
    }
    expect((await guest.get(root)).body.data[0].status).toBe('pending');
    expect((await guest.get(inbox)).body.data).toEqual([]);
    expect((await guest.get('/api/auth/organization/list')).body).toHaveLength(
      0,
    );
    const pair = await Promise.all([act(owner, true), act(owner, false)]);
    expect(pair.map((r) => r.status).sort((a, b) => a - b)).toEqual([204, 409]);
    const approved = pair[0].status === 204;
    expect((await guest.get(inbox)).body.data).toMatchObject([
      {
        subject: approved
          ? 'Jóváhagyták a kérelmedet'
          : 'Elutasították a kérelmedet',
      },
    ]);
    expect((await guest.get(root)).body.data[0].status).toBe(
      approved ? 'approved' : 'declined',
    );
    expect((await guest.get('/api/auth/organization/list')).body).toHaveLength(
      approved ? 1 : 0,
    );
    await guest.get('/api/courses/library').expect(200, []);
    await owner.get('/api/courses/batches').expect(200, []);
  });
  it('removes administrator access from every active session on departure', async () => {
    const admin = await login(fixture.member.email, 11);
    const old = await login(fixture.member.email, 12);
    const org = fixture.organizationId;
    const root = '/api/auth/organization/';
    await database.pool.query(
      "update member set role='admin' where user_id=$1",
      [fixture.member.id],
    );
    await admin.get('/api/courses/batches').expect(200);
    await owner
      .post(root + 'leave')
      .send({ organizationId: org })
      .expect(400);
    await admin
      .post(root + 'remove-member')
      .send({ organizationId: org, memberIdOrEmail: fixture.owner.email })
      .expect(403);
    await owner
      .post(root + 'remove-member')
      .send({ organizationId: org, memberIdOrEmail: fixture.member.email })
      .expect(200);
    for (const client of [old, admin]) {
      await client.get('/api/courses/joins/team').expect(403);
      await client.get('/api/courses/orders/requests').expect(403);
      const fresh = await client
        .get('/api/auth/get-session?disableCookieCache=true')
        .expect(200);
      expect(fresh.body.session.activeOrganizationId).toBeFalsy();
    }
  });
  it('checks authority at transfer time and refuses deletion with attached workshop records', async () => {
    const peer = await login(fixture.member.email, 13);
    const teamId = fixture.organizationId;
    const root = '/api/courses/ownership';
    const memberId = (
      await database.pool.query('select id from member where user_id=$1', [
        fixture.member.id,
      ])
    ).rows[0].id;
    const transfer = (actor: typeof owner) =>
      actor.post(root + '/transfer').send({ teamId, memberId });
    const close = (actor: typeof owner) =>
      actor.post(root + '/close').send({ teamId, name: 'Test Workshop' });
    await owner
      .post('/api/quotes')
      .send({ title: 'Attached quote' })
      .expect(201);
    await close(owner).expect(409);
    await close(peer).expect(403);
    await transfer(peer).expect(403);
    const results = await Promise.all([transfer(owner), transfer(owner)]);
    expect(results.filter((r) => r.status === 204)).toHaveLength(1);
    await owner.get('/api/courses/orders/team').expect(403);
    await peer.get('/api/courses/orders/team').expect(200);
    await owner
      .post('/api/auth/organization/update-member-role')
      .send({ organizationId: teamId, role: 'admin', memberId })
      .expect(403);
    await close(owner).expect(403);
    expect(
      (
        await database.pool.query(
          "select user_id from member where organization_id=$1 and role='owner'",
          [teamId],
        )
      ).rows,
    ).toEqual([{ user_id: fixture.member.id }]);
  });
  it('detaches historical orders on closure but keeps licenses and the other team intact', async () => {
    const peer = await login(fixture.member.email, 14);
    const teamId = fixture.organizationId;
    const root = '/api/courses';
    const [intro, engineering] = (await peer.get(root).expect(200)).body;
    const apply = (item: { slug: string; version: number }) =>
      owner
        .post(root + '/orders/team')
        .send({
          teamId,
          quantity: 2,
          course: item.slug,
          catalogVersion: item.version,
          requestId: randomUUIDv7(),
        })
        .expect(204);
    await apply(intro);
    await apply(engineering);
    const batches = (await owner.get(root + '/batches')).body;
    const link = batches.find(
      (b: { course: string }) => b.course === intro.slug,
    ).link;
    await peer
      .post(root + '/claims/' + link)
      .send({})
      .expect(200);
    await database.pool.query(
      "insert into member(id,organization_id,user_id,role,created_at) values ($1,$2,$3,'member',now())",
      [randomUUIDv7(), fixture.otherOrganizationId, fixture.member.id],
    );
    await owner
      .post(root + '/ownership/close')
      .send({ teamId, name: 'Wrong team' })
      .expect(409);
    await owner
      .post(root + '/ownership/close')
      .send({ teamId, name: 'Test Workshop' })
      .expect(204);
    for (const batch of batches)
      await peer.get(root + '/claims/' + batch.link).expect(404);
    expect((await owner.get(root + '/orders')).body).toHaveLength(2);
    await peer.get(root + '/' + intro.id + '/player').expect(200);
    expect((await peer.get('/api/auth/organization/list')).body).toMatchObject([
      { id: fixture.otherOrganizationId },
    ]);
  });
});
