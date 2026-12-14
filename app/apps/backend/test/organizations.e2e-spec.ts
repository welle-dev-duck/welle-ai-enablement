import { signInWithOtp } from './support/email-otp.js';
import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Organization member activity HTTP journey', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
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
      .set('X-Forwarded-For', '198.22.0.1');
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
});
