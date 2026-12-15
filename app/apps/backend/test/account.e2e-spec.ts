import request from 'supertest';
import { emailCode, signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';

describe('Passwordless account HTTP journey', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
  let fixture: TestFixture;
  let owner: ReturnType<typeof request.agent>;
  let clientNumber = 0;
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
      .set('X-Forwarded-For', '198.23.0.' + ++clientNumber);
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

  it('bounds shared session transfers in short bursts and accepts a pending transfer after recovery', async () => {
    const target = request(application.app.getHttpServer());
    const verify = (token: string) =>
      target
        .post('/api/auth/one-time-token/verify')
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('X-Forwarded-For', '198.23.9.3')
        .send({ token });
    const issue = async () =>
      (await owner.get('/api/auth/one-time-token/generate').expect(200)).body
        .token as string;
    for (let i = 0; i < 10; i++) await verify(await issue()).expect(200);
    const pending = await issue();
    await verify(pending).expect(429);
    await new Promise((resolve) => setTimeout(resolve, 6200));
    await verify(pending).expect(200);
  });

  it('disables password registration, login, reset and changes', async () => {
    for (const path of [
      '/sign-in/email',
      '/sign-up/email',
      '/change-password',
      '/set-password',
      '/request-password-reset',
      '/reset-password',
      '/email-otp/request-password-reset',
      '/email-otp/reset-password',
    ]) {
      await owner
        .post('/api/auth' + path)
        .send({ email: fixture.owner.email, password: 'Retired-password!2026' })
        .expect(404);
    }
    expect(
      (
        await database.pool.query(
          "SELECT id FROM account WHERE provider_id='credential'",
        )
      ).rowCount,
    ).toBe(0);
  });

  it('verifies both email addresses before committing a change and signs in with the new address using OTP', async () => {
    const email = `changed.${fixture.id}@example.test`;
    await owner
      .post('/api/auth/email-otp/request-email-change')
      .send({ newEmail: email })
      .expect(400);
    await owner
      .post('/api/auth/email-otp/send-verification-otp')
      .send({ email: fixture.owner.email, type: 'email-verification' })
      .expect(200);
    await owner
      .post('/api/auth/email-otp/request-email-change')
      .send({
        newEmail: email,
        otp: await emailCode(application, fixture.owner.email),
      })
      .expect(200);
    expect(
      (await owner.get('/api/auth/get-session').expect(200)).body.user.email,
    ).toBe(fixture.owner.email);
    await owner
      .post('/api/auth/email-otp/change-email')
      .send({ newEmail: email, otp: await emailCode(application, email) })
      .expect(200);
    const fresh = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.23.1.1');
    await signInWithOtp(fresh, email, application);
    expect(
      (await fresh.get('/api/auth/get-session').expect(200)).body.user.email,
    ).toBe(email);
  });

  it('keeps the original login when the replacement belongs to another account', async () => {
    const newEmail = fixture.member.email;
    await owner
      .post('/api/auth/email-otp/send-verification-otp')
      .send({ email: fixture.owner.email, type: 'email-verification' })
      .expect(200);
    await owner
      .post('/api/auth/email-otp/request-email-change')
      .send({
        newEmail,
        otp: await emailCode(application, fixture.owner.email),
      })
      .expect(200);
    // The request conceals whether the address exists, but sends no code.
    await application.flushJobs();
    expect(application.emails.some((mail) => mail.to === newEmail)).toBe(false);
    await owner
      .post('/api/auth/email-otp/change-email')
      .send({ newEmail, otp: '000000' })
      .expect(400);
    await owner.post('/api/auth/sign-out').send({}).expect(200);
    await signInWithOtp(owner, fixture.owner.email, application);
    expect(
      (await owner.get('/api/auth/get-session').expect(200)).body.user,
    ).toMatchObject({ id: fixture.owner.id, email: fixture.owner.email });
  });

  it('creates a verified user from the same OTP sign-in endpoint and consumes the code only once', async () => {
    await database.pool.query('DELETE FROM "user" WHERE id=$1', [
      fixture.newcomer.id,
    ]);
    const fresh = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.23.2.' + clientNumber);
    await fresh
      .post('/api/auth/email-otp/send-verification-otp')
      .send({ email: fixture.newcomer.email, type: 'sign-in' })
      .expect(200);
    const otp = await emailCode(application, fixture.newcomer.email);
    const stored = await database.pool.query(
      'SELECT value FROM verification WHERE identifier LIKE $1',
      ['%' + fixture.newcomer.email + '%'],
    );
    expect(
      stored.rows.some((row: { value: string }) => row.value.includes(otp)),
    ).toBe(false);
    const result = await fresh
      .post('/api/auth/sign-in/email-otp')
      .send({ email: fixture.newcomer.email, otp })
      .expect(200);
    fixture.newcomer.id = result.body.user.id;
    expect(result.body.user).toMatchObject({ emailVerified: true, name: '' });
    expect(result.body.user.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7/);
    await fresh
      .post('/api/auth/sign-in/email-otp')
      .send({ email: fixture.newcomer.email, otp })
      .expect(400);
  });
});
