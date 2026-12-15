import request from 'supertest';
import { randomUUIDv7 } from 'node:crypto';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings } from './support/test.types.js';

it('omits CRUD, quote presentation and public PDF routes for a learner deployment', async () => {
  vi.stubEnv('WELLE_EXAMPLES', 'false');
  const db = await new TestDatabase().start();
  const server = await createTestApplication(db);
  try {
    await server.app.init();
    const fixture = await db.seed();
    const http = server.app.getHttpServer();
    const owner = request.agent(http).set('Origin', TestSettings.WEB_ORIGIN);
    await signInWithOtp(owner, fixture.owner.email, server);
    await owner.get('/api/organizations/profile').expect(200);
    await owner.get('/api/courses').expect(200);
    const id = randomUUIDv7();
    for (const feature of ['customers', 'projects', 'quotes']) {
      await owner.get('/api/' + feature).expect(404);
      await owner
        .post('/api/' + feature)
        .send({})
        .expect(404);
    }
    await owner.get('/api/quotes/' + id + '/presentation').expect(404);
    await owner.post('/api/brandings/document-preview').send({}).expect(404);
    await request(http)
      .get('/api/public/offers/' + id)
      .expect(404);
    await request(http)
      .get('/api/public/offers/' + id + '/pdf')
      .expect(404);
  } finally {
    await server.close();
    await db.close();
    vi.unstubAllEnvs();
  }
}, 60000);
