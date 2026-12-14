import { randomUUIDv7 } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { ConfigService } from '@nestjs/config';
import { Queue } from 'bullmq';
import request from 'supertest';
import { NotificationJobKind } from '../src/notifications/types/notification-job.types.js';
import {
  QueueName,
  QueueRouting,
} from '../src/queue/types/queue-routing.types.js';
import { createTestApplication } from './support/test-application.js';
import { TestDatabase } from './support/test-database.js';
import { signInWithOtp } from './support/email-otp.js';
import { TestSettings } from './support/test.types.js';

it('preserves customer snapshots and associated outbox state through estimating migrations', async () => {
  const journal = JSON.parse(
    await readFile('drizzle/meta/_journal.json', 'utf8'),
  );
  const database = await new TestDatabase(randomUUIDv7()).start(
    async (pool) => {
      for (const entry of journal.entries.filter(
        (entry: { idx: number }) => entry.idx < 9,
      ))
        await pool.query(await readFile(`drizzle/${entry.tag}.sql`, 'utf8'));
    },
  );
  const { pool } = database;
  let application:
    Awaited<ReturnType<typeof createTestApplication>> | undefined;
  const queues: Queue[] = [];
  try {
    const org = randomUUIDv7(),
      customer = randomUUIDv7(),
      project = randomUUIDv7();
    const frozenQuote = randomUUIDv7(),
      missingQuote = randomUUIDv7();
    await pool.query(
      "INSERT INTO organization(id,name,slug,created_at) VALUES($1,'Migration test',$1,now())",
      [org],
    );
    await pool.query(
      "INSERT INTO customer(id,organization_id,name,email,address) VALUES($1,$2,'Current contact','current@example.test','Current street')",
      [customer, org],
    );
    await pool.query(
      "INSERT INTO project(id,organization_id,name,customer_id) VALUES($1,$2,'Existing project',$3)",
      [project, org, customer],
    );
    const snapshot = {
      name: 'Frozen recipient',
      email: 'frozen@example.test',
      address: 'Historic street',
      phone: '',
      vatId: '',
    };
    await pool.query(
      'INSERT INTO quote(id,organization_id,project_id,customer_id,recipient) VALUES($1,$2,$3,$4,$5),($6,$2,$3,$4,NULL)',
      [frozenQuote, org, project, customer, snapshot, missingQuote],
    );
    await pool.query('BEGIN');
    await pool.query(
      await readFile('drizzle/0009_project_customers.sql', 'utf8'),
    );
    await pool.query('COMMIT');
    expect((await pool.query('SELECT * FROM project_customer')).rows).toEqual([
      { organization_id: org, project_id: project, customer_id: customer },
    ]);
    expect(
      (
        await pool.query('SELECT recipient FROM quote WHERE id=$1', [
          frozenQuote,
        ])
      ).rows[0].recipient,
    ).toEqual(snapshot);
    expect(
      (
        await pool.query('SELECT recipient FROM quote WHERE id=$1', [
          missingQuote,
        ])
      ).rows[0].recipient,
    ).toMatchObject({
      name: 'Current contact',
      email: 'current@example.test',
      address: 'Current street',
    });
    expect(
      (
        await pool.query(
          "SELECT column_name FROM information_schema.columns WHERE table_name IN ('quote','project') AND column_name='customer_id'",
        )
      ).rowCount,
    ).toBe(0);
    const duplicate = randomUUIDv7();
    await pool.query("UPDATE customer SET phone='+43 660 123456' WHERE id=$1", [
      customer,
    ]);
    await pool.query(
      "INSERT INTO customer(id,organization_id,name,email,phone,created_at) VALUES($1,$2,'current contact','new@example.test','+43 (660) 123456',now() + interval '1 second')",
      [duplicate, org],
    );
    const identityMigration = await readFile(
      'drizzle/0010_customer-phone-identity.sql',
      'utf8',
    );
    await pool.query(`BEGIN; ${identityMigration}\nCOMMIT;`);
    expect(
      (await pool.query('SELECT id,email,address FROM customer')).rows,
    ).toEqual([
      { id: duplicate, email: 'new@example.test', address: 'Current street' },
    ]);
    expect(
      (await pool.query('SELECT customer_id FROM project_customer')).rows,
    ).toEqual([{ customer_id: duplicate }]);
    expect(
      (
        await pool.query('SELECT recipient FROM quote WHERE id=$1', [
          frozenQuote,
        ])
      ).rows[0].recipient,
    ).toEqual(snapshot);
    const recipientLinkMigration = await readFile(
      'drizzle/0011_quote-recipient-customer.sql',
      'utf8',
    );
    await pool.query(`BEGIN; ${recipientLinkMigration}\nCOMMIT;`);
    expect(
      (
        await pool.query(
          'SELECT customer_id, recipient FROM quote WHERE id=$1',
          [frozenQuote],
        )
      ).rows[0],
    ).toEqual({
      customer_id: null,
      recipient: snapshot,
    });
    for (const entry of journal.entries.filter(
      (entry: { idx: number }) => entry.idx > 11 && entry.idx < 16,
    ))
      await pool.query(await readFile(`drizzle/${entry.tag}.sql`, 'utf8'));

    const fixture = await database.seed();
    const memberId = randomUUIDv7();
    await pool.query(
      "insert into member (id, organization_id, user_id, role, created_at) values ($1,$2,$3,'owner',now())",
      [memberId, org, fixture.owner.id],
    );
    const auditId = randomUUIDv7();
    await pool.query(
      "insert into project_audit (id, organization_id, user_id, project_id, quote_id, actor_kind, action) values ($1,$2,$3,$4,$5,'member','quote.updated')",
      [auditId, org, fixture.owner.id, project, frozenQuote],
    );
    const pending = randomUUIDv7();
    const processed = randomUUIDv7();
    const failed = randomUUIDv7();
    const independent = randomUUIDv7();
    await pool.query(
      `
      insert into work_outbox (id, kind, payload, project_id, quote_id, delivered_at, leased_until, processed_at, failed_at)
      values ($1, $7, $8, $5, $6, now(), now() + interval '1 hour', null, null),
        ($2, 'test.work', '{}', $5, null, now(), null, now(), null),
        ($3, 'test.work', '{}', null, $6, null, null, null, now()),
        ($4, 'test.work', '{}', null, null, null, now() + interval '1 hour', null, null)`,
      [
        pending,
        processed,
        failed,
        independent,
        project,
        frozenQuote,
        NotificationJobKind.EMAIL,
        {
          to: fixture.owner.email,
          subject: 'Historical job',
          text: 'Recovered after migration',
        },
      ],
    );
    const outboxState =
      'select id, payload, delivered_at, leased_until, processed_at, failed_at from work_outbox order by id';
    const before = (await pool.query(outboxState)).rows;
    const ownership = await readFile(
      'drizzle/0016_estimating-work-ownership.sql',
      'utf8',
    );
    await pool.query(`BEGIN; ${ownership}\nCOMMIT;`);

    expect((await pool.query(outboxState)).rows).toEqual(before);
    expect((await pool.query('select * from estimating_work')).rows).toEqual(
      expect.arrayContaining([
        { outbox_id: pending, project_id: project, quote_id: frozenQuote },
        { outbox_id: processed, project_id: project, quote_id: null },
        { outbox_id: failed, project_id: null, quote_id: frozenQuote },
      ]),
    );
    const retiredJob = randomUUIDv7();
    const positionId = randomUUIDv7();
    await pool.query(
      "insert into work_outbox (id, kind, payload) values ($1, 'estimating.draft-generation.requested', '{}')",
      [retiredJob],
    );
    await pool.query('update quote set lines = $2::jsonb where id = $1', [
      frozenQuote,
      JSON.stringify([
        {
          id: positionId,
          description: 'Repair the stairs',
          specification: 'Replace damaged treads',
          quantity: 3,
          unit: 'Stück',
          unitPrice: 75,
          vatRate: 19,
          confirmed: true,
          internalNotes: 'Keep handrail',
          origin: 'generated',
          factId: randomUUIDv7(),
          edited: true,
        },
      ]),
    ]);
    for (const entry of journal.entries.filter(
      (entry: { idx: number }) => entry.idx > 16,
    ))
      await pool.query(await readFile(`drizzle/${entry.tag}.sql`, 'utf8'));
    expect(
      (
        await pool.query(
          "select to_regclass('workflow_operation') as workflows, to_regclass('agent_conversation') as conversations",
        )
      ).rows[0],
    ).toEqual({ workflows: null, conversations: null });
    expect(
      (
        await pool.query('select id from work_outbox where id = $1', [
          retiredJob,
        ])
      ).rows,
    ).toEqual([]);
    expect(
      (await pool.query('select lines from quote where id = $1', [frozenQuote]))
        .rows[0].lines,
    ).toEqual([
      {
        id: positionId,
        description: 'Repair the stairs',
        specification: 'Replace damaged treads',
        quantity: 3,
        unit: 'Stück',
        unitPrice: 75,
        vatRate: 19,
        confirmed: true,
        internalNotes: 'Keep handrail',
      },
    ]);
    application = await createTestApplication(database);
    application.app.get(ConfigService).set('QUEUE_ROUTING', QueueRouting.SPLIT);
    await application.app.init();
    const owner = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN);
    await signInWithOtp(owner, fixture.owner.email, {
      emails: application.emails,
      flushJobs: async () => undefined,
    });
    await owner
      .post('/api/auth/organization/set-active')
      .send({ organizationId: org })
      .expect(200);
    const activity = await owner
      .get(`/api/organizations/members/${memberId}/activity`)
      .expect(200);
    expect(activity.body.data).toContainEqual(
      expect.objectContaining({
        id: auditId,
        quoteId: frozenQuote,
        action: 'quote.updated',
      }),
    );
    const destination = await owner
      .post('/api/projects')
      .send({ name: 'Destination after migration' })
      .expect(201);
    const { body: quote } = await owner
      .get(`/api/quotes/${frozenQuote}`)
      .expect(200);
    const moved = await owner
      .post(`/api/quotes/${frozenQuote}/move`)
      .send({ version: quote.version, projectId: destination.body.id })
      .expect(201);
    expect(moved.body.recipient).toEqual(snapshot);
    expect(
      (
        await pool.query(
          'select project_id from estimating_work where outbox_id = $1',
          [pending],
        )
      ).rows,
    ).toEqual([{ project_id: destination.body.id }]);
    await pool.query(
      "update work_outbox set leased_until = now() - interval '1 second' where id = $1",
      [pending],
    );
    await application.flushJobs(NotificationJobKind.EMAIL);
    expect(
      application.emails.filter(({ subject }) => subject === 'Historical job'),
    ).toHaveLength(1);
    for (const name of Object.values(QueueName)) {
      const queue = new Queue(name, {
        prefix: 'welle-test-' + database.id,
        connection: { host: '127.0.0.1', port: 56380 },
      });
      queues.push(queue);
      expect((await queue.getJob(pending))?.id).toBe(
        name === QueueName.LEGACY ? pending : undefined,
      );
      expect(await queue.getJob(processed)).toBeUndefined();
      expect(await queue.getJob(failed)).toBeUndefined();
    }
    const newOtp = await pool.query<{ queue_name: string }>(
      'select queue_name from work_outbox where kind = $1 and id <> $2',
      [NotificationJobKind.EMAIL, pending],
    );
    expect(newOtp.rows).toEqual([{ queue_name: QueueName.FAST }]);
    expect(
      (
        await pool.query('select processed_at from work_outbox where id = $1', [
          pending,
        ])
      ).rows[0].processed_at,
    ).toBeTruthy();
    await pool.query('delete from work_outbox where kind = $1 and id <> $2', [
      NotificationJobKind.EMAIL,
      pending,
    ]);
    const queuedIds = async () =>
      (
        await pool.query<{ id: string }>(
          'select id from work_outbox order by id',
        )
      ).rows.map(({ id }) => id);
    const quoteEntry = { id: frozenQuote, version: moved.body.version };
    const source = await owner.get(`/api/projects/${project}`).expect(200);
    const projectEntry = { id: project, version: source.body.version };
    await pool.query(`
      create function reject_entity_delete() returns trigger language plpgsql as $$
      begin
        raise exception 'test rollback after queue cancellation';
      end;
      $$;
      create trigger reject_entity_delete before delete on quote for each row execute function reject_entity_delete();
      create trigger reject_entity_delete before delete on project for each row execute function reject_entity_delete();
    `);
    try {
      await owner
        .delete(`/api/quotes/${frozenQuote}`)
        .send({ version: quoteEntry.version })
        .expect(500);
      expect(await queuedIds()).toEqual(
        [pending, processed, failed, independent].sort(),
      );
      await owner
        .post('/api/quotes/bulk-delete')
        .send({ entries: [quoteEntry] })
        .expect(500);
      await owner.get(`/api/quotes/${frozenQuote}`).expect(200);
      expect(await queuedIds()).toEqual(
        [pending, processed, failed, independent].sort(),
      );

      await owner
        .post('/api/projects/bulk-delete')
        .send({ entries: [projectEntry] })
        .expect(500);
      await owner.get(`/api/projects/${project}`).expect(200);
      expect(await queuedIds()).toEqual(
        [pending, processed, failed, independent].sort(),
      );
    } finally {
      await pool.query(`
        drop trigger reject_entity_delete on quote;
        drop trigger reject_entity_delete on project;
        drop function reject_entity_delete();
      `);
    }
    await owner
      .post('/api/quotes/bulk-delete')
      .send({ entries: [quoteEntry] })
      .expect(200);
    expect(await queuedIds()).toEqual([processed, independent].sort());
    await owner
      .post('/api/projects/bulk-delete')
      .send({ entries: [projectEntry] })
      .expect(200);
    expect(await queuedIds()).toEqual([independent]);
  } finally {
    await Promise.allSettled(queues.map((queue) => queue.close()));
    try {
      await application?.close();
    } finally {
      await database.close();
    }
  }
}, 60000);
