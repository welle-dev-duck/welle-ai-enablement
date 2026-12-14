import { signInWithOtp } from './support/email-otp.js';
import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings } from './support/test.types.js';

it('keeps independent sessions readable behind one frontend proxy while retaining failed-login limits', async () => {
  const database = await new TestDatabase().start();
  const fixture = await database.seed();
  const application = await createTestApplication(database);
  try {
    await application.app.init();
    const server = application.app.getHttpServer();
    const agents = [fixture.owner, fixture.member].map((person) => ({
      person,
      http: request
        .agent(server)
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('X-Forwarded-For', '198.19.200.10'),
    }));
    for (const { person, http } of agents)
      await signInWithOtp(http, person.email, application);
    for (let index = 0; index < 120; index++) {
      const { person, http } = agents[index % agents.length];
      const response = await http.get('/api/auth/get-session');
      expect(
        response.status,
        `Valid session read ${index + 1} through a shared proxy`,
      ).toBe(200);
      expect(response.body.user.id).toBe(person.id);
    }
    const attacker = request(server)
      .post('/api/auth/sign-in/email-otp')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.19.200.10');
    await attacker
      .send({ email: fixture.owner.email, otp: '000000' })
      .expect(400);
    await request(server)
      .post('/api/auth/sign-in/email-otp')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.19.200.10')
      .send({ email: fixture.owner.email, otp: '000000' })
      .expect(429);
  } finally {
    await application.close();
    await database.close();
  }
}, 60000);
