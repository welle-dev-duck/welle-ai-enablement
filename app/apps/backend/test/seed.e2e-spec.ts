import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { TestDatabase } from './support/test-database.js';

const execute = promisify(execFile);
it('seeds the enclosed starter and preserves subsequent edits', async () => {
  const database = await new TestDatabase().start();
  try {
    const run = () =>
      execute(process.execPath, ['scripts/seed-starter.mjs'], {
        env: {
          ...process.env,
          NODE_ENV: 'test',
          DATABASE_URL: database.url,
          SEED_USER_EMAIL: 'starter@example.test',
        },
        timeout: 30000,
      });
    await run();
    expect(
      (await database.pool.query('SELECT count(*)::int AS n FROM quote'))
        .rows[0].n,
    ).toBe(2);
    await database.pool.query("UPDATE quote SET title='Human edit'");
    await run();
    expect(
      (
        await database.pool.query(
          "SELECT count(*)::int AS n FROM quote WHERE title='Human edit'",
        )
      ).rows[0].n,
    ).toBe(2);
    expect(
      (
        await database.pool.query(
          'SELECT count(*)::int AS n FROM account WHERE password IS NOT NULL',
        )
      ).rows[0].n,
    ).toBe(0);
  } finally {
    await database.close();
  }
}, 60000);
