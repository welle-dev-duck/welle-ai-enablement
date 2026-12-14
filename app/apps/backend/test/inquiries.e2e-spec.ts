import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings } from './support/test.types.js';

describe('Public Welle inquiries', () => {
  const database = new TestDatabase();
  let server: Awaited<ReturnType<typeof createTestApplication>>;
  const input = {
    page: 'engineering',
    program: 'Welle Engineering · Online kurzus',
    email: 'welle-inquiry@example.test',
    task: 'Hat fővel tervezünk.',
  };
  const submit = (body: object) =>
    request(server.app.getHttpServer())
      .post('/api/inquiries')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .send(body);

  beforeAll(async () => {
    await database.start();
    server = await createTestApplication(database);
    await server.app.init();
  }, 60000);

  afterAll(async () => {
    await server?.close();
    await database.close();
  });

  it('stores the inquiry without an account and exposes no read endpoint', async () => {
    await submit({ ...input, task: '  ' + input.task + '  ' }).expect(204);
    const { rows } = await database.pool.query(
      'select * from inquiry where email=$1',
      [input.email],
    );
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject(input);
    expect(rows[0].id).toMatch(/^[a-f0-9-]{14}7/);
    await request(server.app.getHttpServer()).get('/api/inquiries').expect(404);
    await database.pool.query('delete from inquiry where id=$1', [rows[0].id]);
  });

  it('rejects invalid and overposted fields without storing them', async () => {
    for (const invalid of [
      { email: 'invalid' },
      { page: 'unknown' },
      { task: 'x'.repeat(851) },
      { program: '  ' },
      { id: 'client-id' },
    ]) {
      await submit({ ...input, ...invalid }).expect(400);
    }
    const { rowCount } = await database.pool.query('select id from inquiry');
    expect(rowCount).toBe(0);
  });
});
