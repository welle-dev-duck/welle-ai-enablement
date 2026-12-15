import { randomUUIDv7 } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import request from 'supertest';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings } from './support/test.types.js';

it('upgrades pilot orders, an unspent link and a lifetime license together', async () => {
  const journal = JSON.parse(
    await readFile('drizzle/meta/_journal.json', 'utf8'),
  );
  const migration = (tag: string) =>
    readFile('drizzle/' + tag + '.sql', 'utf8');
  const db = await new TestDatabase(randomUUIDv7()).start(async (pool) => {
    for (const entry of journal.entries)
      if (entry.idx <= 23) await pool.query(await migration(entry.tag));
  });
  let app: Awaited<ReturnType<typeof createTestApplication>> | undefined;
  try {
    const fixture = await db.seed();
    const requestId = randomUUIDv7();
    const personal = randomUUIDv7(),
      license = randomUUIDv7(),
      team = randomUUIDv7(),
      link = randomUUIDv7();
    await db.pool.query(
      "INSERT INTO course_order(id, buyer_id,request_id,team_id,course,quantity,unit_price) VALUES ($1,$2,$3,NULL,'llm-fundamentals',1,8700), ($4,$2,$5,$6,'ai-engineering-crash-course',2,28000)",
      [
        personal,
        fixture.owner.id,
        requestId,
        team,
        randomUUIDv7(),
        fixture.organizationId,
      ],
    );
    await db.pool.query(
      "INSERT INTO course_license(id,learner_id,course,order_id) VALUES ($1,$2,'llm-fundamentals',$3)",
      [license, fixture.owner.id, personal],
    );
    await db.pool.query(
      "INSERT INTO course_batch(order_id,team_id,course,quantity,link) VALUES ($1,$2,'ai-engineering-crash-course',2,$3)",
      [team, fixture.organizationId, link],
    );
    // A conflicting legacy grant must block the upgrade rather than silently move it.
    const client = await db.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        "UPDATE course_license SET course='ai-engineering-crash-course' WHERE order_id=$1",
        [personal],
      );
      await expect(
        client.query(await migration('0024_versioned_catalog')),
      ).rejects.toMatchObject({ code: '23514' });
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
    for (const entry of journal.entries)
      if (entry.idx > 23) await db.pool.query(await migration(entry.tag));
    await expect(
      db.pool.query(
        'DELETE FROM catalog_course WHERE id=(SELECT course FROM course_order WHERE id=$1)',
        [personal],
      ),
    ).rejects.toMatchObject({ code: '23503' });
    const cascades = [
      'lesson_progress',
      'study_entry',
      'practice_attempt',
      'assessment_attempt',
      'course_completion',
      'staff_permission',
      'course_notice',
      'team_join_request',
      'personal_workspace',
    ];
    const foreignKeys = await db.pool.query<{ relation: string }>(
      `SELECT conrelid::regclass::text AS relation FROM pg_constraint
       WHERE confrelid = '"user"'::regclass AND confdeltype = 'c'
       AND conrelid::regclass::text = ANY($1::text[])`,
      [cascades],
    );
    expect(new Set(foreignKeys.rows.map((row) => row.relation))).toEqual(
      new Set(cascades),
    );
    expect(
      (
        await db.pool.query(
          `SELECT confdeltype FROM pg_constraint WHERE conrelid='course_certificate'::regclass AND confrelid='course_completion'::regclass`,
        )
      ).rows,
    ).toEqual([{ confdeltype: 'c' }]);
    app = await createTestApplication(db);
    await app.app.init();
    const buyer = request
      .agent(app.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN);
    await signInWithOtp(buyer, fixture.owner.email, app);
    await buyer
      .post('/api/courses/orders/personal')
      .send({ course: 'llm-fundamentals', catalogVersion: 1, requestId })
      .expect(204);
    await buyer.get('/api/courses/llm-fundamentals/lesson').expect(200);
    expect((await buyer.get('/api/courses/orders').expect(200)).body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: personal,
          fulfillmentId: license,
          total: 8700,
          status: 'completed',
          personalWorkspaceId: fixture.owner.id,
          course: 'llm-fundamentals',
          unitPrice: 8700,
        }),
        expect.objectContaining({
          id: team,
          fulfillmentId: team,
          total: 56000,
          personalWorkspaceId: null,
          course: 'ai-engineering-crash-course',
          unitPrice: 28000,
        }),
      ]),
    );
    await buyer
      .post('/api/courses/claims/' + link)
      .send({})
      .expect(200, { course: 'ai-engineering-crash-course' });
    expect(
      (await buyer.get('/api/courses/batches').expect(200)).body,
    ).toMatchObject([{ link, remaining: 1 }]);
    await app.flushJobs();
    const deletion = await db.pool.connect();
    try {
      await deletion.query('BEGIN');
      await deletion.query('DELETE FROM "user" WHERE id=$1', [
        fixture.owner.id,
      ]);
      expect(
        (
          await deletion.query(
            'SELECT owner_id FROM personal_workspace WHERE owner_id=$1',
            [fixture.owner.id],
          )
        ).rowCount,
      ).toBe(0);
      expect(
        (
          await deletion.query(
            'SELECT buyer_id,personal_workspace_id,unit_price FROM course_order WHERE id=$1',
            [personal],
          )
        ).rows,
      ).toEqual([
        { buyer_id: null, personal_workspace_id: null, unit_price: 8700 },
      ]);
    } finally {
      await deletion.query('ROLLBACK');
      deletion.release();
    }
    await db.cleanup(fixture.id);
  } finally {
    await app?.close();
    await db.close();
  }
}, 60000);
