import { randomUUIDv7 } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseEnv } from 'node:util';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const files = {};
for (const file of ['.env', '.env.local'])
  if (existsSync(file))
    Object.assign(files, parseEnv(readFileSync(file, 'utf8')));
const environment = { ...files, ...process.env };
if (environment.NODE_ENV === 'production' || process.argv.length > 2)
  throw new Error('Starter seeding is local-only and never resets a database.');
const url = new URL(environment.DATABASE_URL);
const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
const development =
  local &&
  url.port === '5433' &&
  url.pathname === '/welle';
const test =
  local &&
  environment.NODE_ENV === 'test' &&
  url.port === '55433' &&
  /^\/welle_test_[a-f0-9]{32}$/.test(url.pathname) &&
  decodeURIComponent(url.username) === 'welle_test';
if (!development && !test)
  throw new Error(
    'Use the starter database on loopback port 5433 or an owned disposable test database on 55433.',
  );
const email = environment.SEED_USER_EMAIL || 'demo@welle.local';
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  throw new Error('Invalid SEED_USER_EMAIL.');
const pool = new Pool({ connectionString: url.href, max: 2 });
const client = await pool.connect();
try {
  if (test) {
    const result = await client.query(
      "SELECT shobj_description(oid,'pg_database') AS owner FROM pg_database WHERE datname=current_database()",
    );
    if (
      result.rows[0]?.owner
        ?.replace('welle-tests:', '')
        .replaceAll('-', '') !==
      url.pathname.slice('/welle_test_'.length)
    )
      throw new Error('Test ownership marker missing.');
  }
  await client.query(
    "SELECT pg_advisory_lock(hashtext('welle-seed'))",
  );
  await migrate(drizzle(pool), { migrationsFolder: resolve('drizzle') });
  await client.query('BEGIN');
  const existing = await client.query(
    "SELECT id FROM organization WHERE slug = 'welle'",
  );
  if (existing.rowCount) {
    await client.query('COMMIT');
    console.log('Starter already seeded. Existing edits were preserved.');
  } else {
    const userId = randomUUIDv7(),
      organizationId = randomUUIDv7(),
      customerId = randomUUIDv7(),
      projectId = randomUUIDv7();
    await client.query(
      'INSERT INTO "user"(id,name,email,email_verified,role) VALUES($1,$2,$3,true,$4)',
      [userId, 'Alex Handwerker', email, 'user'],
    );
    await client.query(
      'INSERT INTO organization(id,name,slug,country,created_at) VALUES($1,$2,$3,$4,now())',
      [organizationId, 'Welle', 'welle', 'DE'],
    );
    await client.query(
      'INSERT INTO member(id,organization_id,user_id,role,created_at) VALUES($1,$2,$3,$4,now())',
      [randomUUIDv7(), organizationId, userId, 'owner'],
    );
    await client.query(
      'INSERT INTO organization_profile(id,organization_id,address,postal_code,city,email,phone,preferred_language,default_vat_rate) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [
        randomUUIDv7(),
        organizationId,
        'Werkstraße 12',
        '04109',
        'Leipzig',
        'werkstatt@example.test',
        '+49 341 5550100',
        'de',
        19,
      ],
    );
    await client.query(
      'INSERT INTO organization_branding(id,organization_id) VALUES($1,$2)',
      [randomUUIDv7(), organizationId],
    );
    await client.query(
      'INSERT INTO customer(id,organization_id,name,email,address) VALUES($1,$2,$3,$4,$5)',
      [
        customerId,
        organizationId,
        'Anna Müller',
        'anna@example.test',
        'Lindenstraße 18, 04177 Leipzig',
      ],
    );
    await client.query(
      'INSERT INTO project(id,organization_id,name,site) VALUES($1,$2,$3,$4)',
      [projectId, organizationId, 'Fassade Lindenstraße', 'Leipzig'],
    );
    await client.query(
      'INSERT INTO project_customer(organization_id,project_id,customer_id) VALUES($1,$2,$3)',
      [organizationId, projectId, customerId],
    );
    for (const [title, quantity, unitPrice] of [
      ['Fassade vorbereiten', 24, 35],
      ['Innenwand streichen', null, null],
    ]) {
      const lines = [
        {
          id: randomUUIDv7(),
          description: title,
          specification: '',
          quantity,
          unit: 'm²',
          unitPrice,
          vatRate: 19,
          confirmed: false,
          internalNotes: '',
        },
      ];
      await client.query(
        'INSERT INTO quote(id,organization_id,title,project_id,customer_id,lines) VALUES($1,$2,$3,$4,$5,$6::jsonb)',
        [
          randomUUIDv7(),
          organizationId,
          title,
          projectId,
          customerId,
          JSON.stringify(lines),
        ],
      );
    }
    await client.query('COMMIT');
    console.log(
      'Starter seeded: one workspace, customer, project, two calculations.',
    );
    console.log(
      'Sign in as ' + email + ' with an email code from the backend log.',
    );
  }
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  throw error;
} finally {
  await client
    .query("SELECT pg_advisory_unlock(hashtext('welle-seed'))")
    .catch(() => {});
  client.release();
  await pool.end();
}
