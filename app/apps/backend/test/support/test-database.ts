import { randomUUIDv7 } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, sep } from 'node:path';
import { Pool } from 'pg';
import { Queue } from 'bullmq';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { LocalDisk } from '@nestjs/storage';
import { QueueName } from '../../src/queue/types/queue-routing.types.js';
import { TestSettings, type TestFixture } from './test.types.js';

export function testAdminUrl() {
  const url = new URL(
    process.env.TEST_DATABASE_ADMIN_URL ?? TestSettings.ADMIN_URL,
  );
  if (
    !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
    url.pathname !== '/welle_test_control' ||
    decodeURIComponent(url.username) !== 'welle_test'
  )
    throw new Error(
      'Tests require the dedicated loopback welle_test_control database and welle_test user.',
    );
  return url;
}

export function testRedisUrl() {
  const url = new URL(
    process.env.CAPACITY_REDIS_URL ?? 'redis://127.0.0.1:56380',
  );
  if (
    !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
    !['redis:', 'rediss:'].includes(url.protocol) ||
    !/^\/?\d*$/.test(url.pathname) ||
    url.search ||
    url.hash
  ) {
    throw new Error('Tests require a dedicated loopback Redis endpoint.');
  }
  return url;
}
export class TestDatabase {
  private readonly admin: Pool;
  readonly id: string;
  readonly name: string;
  readonly url: string;
  readonly pool: Pool;
  private directory: string | undefined;
  private owned = false;
  private readonly fixtures = new Map<string, TestFixture>();
  constructor(id = process.env.E2E_RUN_ID ?? randomUUIDv7()) {
    assertRunId(id);
    this.id = id;
    this.name = 'welle_test_' + id.replaceAll('-', '');
    const admin = testAdminUrl();
    this.admin = new Pool({ connectionString: admin.href, max: 2 });
    admin.pathname = '/' + this.name;
    this.url = admin.href;
    this.pool = new Pool({ connectionString: this.url, max: 4 });
  }
  async start(migrateDatabase?: (pool: Pool) => Promise<void>) {
    try {
      await this.admin.query(`CREATE DATABASE "${this.name}"`);
      this.owned = true;
      await this.admin.query(
        `COMMENT ON DATABASE "${this.name}" IS 'welle-tests:${this.id}'`,
      );
      this.directory = resolve(tmpdir(), 'welle-test-' + this.id);
      await mkdir(this.directory);
      await writeFile(resolve(this.directory, '.test-owner'), this.id);
      if (migrateDatabase) await migrateDatabase(this.pool);
      else
        await migrate(drizzle(this.pool), {
          migrationsFolder: resolve('drizzle'),
        });
      return this;
    } catch (error) {
      await this.close();
      throw error;
    }
  }
  get storageRoot() {
    if (!this.directory) throw new Error('Test database not started');
    return this.directory;
  }
  async seed(): Promise<TestFixture> {
    const id = randomUUIDv7(),
      org = randomUUIDv7(),
      other = randomUUIDv7(),
      quoteId = randomUUIDv7(),
      foreignQuoteId = randomUUIDv7();
    const person = (role: string) => ({
      id: randomUUIDv7(),
      email: `${role}.${id}@example.test`,
    });
    const fixture: TestFixture = {
      id,
      organizationId: org,
      otherOrganizationId: other,
      owner: person('owner'),
      member: person('member'),
      outsider: person('outsider'),
      newcomer: person('newcomer'),
      quoteId,
      foreignQuoteId,
      title: 'Facade reference ' + id,
      customerEmail: `customer.${id}@example.test`,
    };
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      for (const [organizationId, name] of [
        [org, 'Test Workshop'],
        [other, 'Other Workshop'],
      ])
        await client.query(
          "INSERT INTO organization(id,name,slug,country,created_at) VALUES($1,$2,$1,'AT',$3)",
          [organizationId, name, TestSettings.FIXED_DATE],
        );
      for (const [person, organizationId, role] of [
        [fixture.owner, org, 'owner'],
        [fixture.member, org, 'member'],
        [fixture.outsider, other, 'owner'],
        [fixture.newcomer, null, 'owner'],
      ] as const) {
        await client.query(
          "INSERT INTO \"user\"(id,name,email,email_verified,role,preferred_locale) VALUES($1,'Test Estimator',$2,true,'user','en')",
          [person.id, person.email],
        );
        if (organizationId)
          await client.query(
            'INSERT INTO member(id,organization_id,user_id,role,created_at) VALUES($1,$2,$3,$4,$5)',
            [
              randomUUIDv7(),
              organizationId,
              person.id,
              role,
              TestSettings.FIXED_DATE,
            ],
          );
      }
      await client.query('COMMIT');
      this.fixtures.set(id, fixture);
      return fixture;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
  async cleanup(id: string) {
    const fixture = this.fixtures.get(id);
    if (!fixture) return;
    const client = await this.pool.connect();
    const orgs = [fixture.organizationId, fixture.otherOrganizationId];
    const users = [
      fixture.owner.id,
      fixture.member.id,
      fixture.outsider.id,
      fixture.newcomer.id,
    ];
    try {
      await client.query('BEGIN');
      // No blanket reset: select only records owned by this fixture's two tenants.
      // Include organizations created through the real onboarding UI by this
      // fixture's otherwise unassociated user, without touching other fixtures.
      const created = await client.query(
        "SELECT organization_id FROM member WHERE user_id=$1 AND role='owner'",
        [fixture.newcomer.id],
      );
      orgs.push(...created.rows.map((row) => row.organization_id));
      await client.query(
        `DELETE FROM verification WHERE EXISTS (
          SELECT 1 FROM (SELECT email FROM "user" WHERE id=ANY($1::text[]) UNION SELECT unnest($2::text[])) AS owned_emails
          WHERE position(owned_emails.email in verification.identifier) > 0
        )`,
        [
          users,
          [
            fixture.owner.email,
            fixture.member.email,
            fixture.outsider.email,
            fixture.newcomer.email,
          ],
        ],
      );
      await client.query(
        `DELETE FROM work_outbox WHERE kind='email.notification.requested' AND payload->>'to' IN (SELECT email FROM "user" WHERE id=ANY($1::text[]) UNION SELECT email FROM invitation WHERE organization_id=ANY($2::text[]) UNION SELECT unnest($3::text[]))`,
        [
          users,
          orgs,
          [
            fixture.owner.email,
            fixture.member.email,
            fixture.outsider.email,
            fixture.newcomer.email,
          ],
        ],
      );
      if (
        (await client.query("SELECT to_regclass('staff_audit') AS staff"))
          .rows[0].staff
      )
        await client.query(
          'DELETE FROM staff_audit WHERE actor=ANY($1::text[])',
          [users],
        );
      const pilot = await client.query(
        "SELECT to_regclass('course_order') AS orders, to_regclass('inquiry') AS inquiries",
      );
      // Anonymous inquiries belong to the fixture through its unique customer address.
      if (pilot.rows[0].inquiries)
        await client.query('DELETE FROM inquiry WHERE email=$1', [
          fixture.customerEmail,
        ]);
      if (pilot.rows[0].orders) {
        await client.query(
          'delete from course_license where order_id is null and learner_id=any($1::text[])',
          [users],
        );
        const owned =
          'SELECT id FROM course_order WHERE buyer_id=ANY($1::text[])';
        await client.query(
          'DELETE FROM course_license WHERE order_id IN (' + owned + ')',
          [users],
        );
        await client.query(
          'DELETE FROM course_batch WHERE order_id IN (' + owned + ')',
          [users],
        );
        await client.query(
          'DELETE FROM course_order WHERE buyer_id=ANY($1::text[])',
          [users],
        );
      }
      const { rows: schema } = await client.query<{ examples: boolean }>(
        "SELECT to_regclass('project_audit') IS NOT NULL AS examples",
      );
      if (schema[0].examples) {
        // Tenant-owned fixture cleanup is administrative; production has no audit-delete endpoint.
        await client.query(
          'DELETE FROM project_audit WHERE organization_id=ANY($1::text[])',
          [orgs],
        );
        await client.query(
          'DELETE FROM publication WHERE organization_id=ANY($1::text[])',
          [orgs],
        );
        await client.query(
          'DELETE FROM quote WHERE organization_id=ANY($1::text[])',
          [orgs],
        );
        await client.query(
          'DELETE FROM project WHERE organization_id=ANY($1::text[])',
          [orgs],
        );
        await client.query(
          'DELETE FROM customer WHERE organization_id=ANY($1::text[])',
          [orgs],
        );
      }
      await client.query(
        'DELETE FROM storage_upload_intent WHERE owner_id=ANY($1::text[])',
        [orgs],
      );
      await client.query('DELETE FROM organization WHERE id=ANY($1::text[])', [
        orgs,
      ]);
      await client.query('DELETE FROM "user" WHERE id=ANY($1::text[])', [
        users,
      ]);
      await client.query('COMMIT');
      this.fixtures.delete(id);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
    const disk = new LocalDisk({ root: this.storageRoot });
    for (const purpose of await readdir(this.storageRoot, {
      withFileTypes: true,
    })) {
      if (!purpose.isDirectory() || purpose.name.startsWith('.')) continue;
      for (const org of orgs) {
        const target = resolve(this.storageRoot, purpose.name, org);
        if (!target.startsWith(resolve(this.storageRoot) + sep))
          throw new Error('Unsafe fixture storage cleanup');
        // Delete through the SDK so its private metadata sidecars are removed too.
        const keys: string[] = [];
        for await (const object of disk.listAll({
          prefix: `${purpose.name}/${org}/`,
        }))
          keys.push(object.key);
        await disk.delete(keys);
        await rm(target, { recursive: true, force: true });
      }
    }
  }
  async assertClean() {
    if (this.fixtures.size)
      throw new Error(`${this.fixtures.size} test fixtures were not released.`);
    // This pool can only connect to the UUID-owned disposable database.
    const { rows } = await this.pool.query(
      "SELECT tablename FROM pg_tables WHERE schemaname='public'",
    );
    for (const { tablename } of rows) {
      if (!/^[a-z_]+$/.test(tablename))
        throw new Error('Unexpected test table identifier');
      // Global Git-authored data is independent of every test tenant.
      if (tablename === 'catalog_course' || tablename === 'catalog_revision')
        continue;
      const result = await this.pool.query(
        `SELECT count(*)::int AS remaining FROM "${tablename}"${tablename === 'installation_type' ? ' WHERE organization_id IS NOT NULL' : ''}`,
      );
      if (result.rows[0].remaining !== 0)
        throw new Error(
          `Fixture cleanup left ${result.rows[0].remaining} rows in ${tablename}.`,
        );
    }
    const files = await readdir(this.storageRoot, {
      recursive: true,
      withFileTypes: true,
    });
    if (files.some((entry) => entry.isFile() && entry.name !== '.test-owner'))
      throw new Error('Fixture cleanup left storage objects or metadata.');
  }
  async close() {
    if (!this.pool.ended) await this.pool.end();
    try {
      if (this.owned) {
        await cleanupTestRun(this.id);
        this.owned = false;
      }
    } finally {
      if (!this.admin.ended) await this.admin.end();
    }
  }
}
function assertRunId(id: string) {
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  )
    throw new Error('Test run IDs must be UUIDv7.');
}
export async function cleanupTestRun(id: string) {
  assertRunId(id);
  const redis = testRedisUrl();
  const connection = {
    host: redis.hostname.replace(/^\[|\]$/g, ''),
    port: Number(redis.port || 6379),
    username: redis.username ? decodeURIComponent(redis.username) : undefined,
    password: redis.password ? decodeURIComponent(redis.password) : undefined,
    db: Number(redis.pathname.slice(1) || 0),
    ...(redis.protocol === 'rediss:' ? { tls: {} } : {}),
    maxRetriesPerRequest: 1,
    connectTimeout: 5000,
  };
  const name = 'welle_test_' + id.replaceAll('-', ''),
    admin = new Pool({ connectionString: testAdminUrl().href });
  try {
    const { rows } = await admin.query(
      "SELECT shobj_description(oid,'pg_database') AS owner FROM pg_database WHERE datname=$1",
      [name],
    );
    if (rows.length) {
      if (rows[0].owner !== `welle-tests:${id}`)
        throw new Error(
          'Refusing to drop a database without this test run ownership marker.',
        );
      // Files in one suite reuse its owned database ID. Retire only that run's
      // queues after its app closes, so retained jobs cannot leak between files.
      for (const prefix of ['welle-test-' + id, 'seed-test-' + id]) {
        for (const name of Object.values(QueueName)) {
          const queue = new Queue(name, {
            prefix,
            connection,
          });
          try {
            await queue.obliterate({ force: true });
          } finally {
            await queue.close();
          }
        }
      }
      await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
    }
  } finally {
    await admin.end();
  }
  const target = resolve(tmpdir(), 'welle-test-' + id),
    parent = resolve(tmpdir());
  if (!target.startsWith(parent + sep))
    throw new Error('Unsafe test storage cleanup');
  const owner = await readFile(resolve(target, '.test-owner'), 'utf8').catch(
    (error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return null;
      throw error;
    },
  );
  if (owner !== null) {
    if (owner !== id) throw new Error('Invalid test storage ownership marker.');
    await rm(target, { recursive: true, force: true });
  }
}
