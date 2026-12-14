import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { TestDatabase } from './support/test-database.js';

const run = promisify(execFile);

it('repeats the example seed without losing edits or adding another workspace', async () => {
  const database = await new TestDatabase().start();
  const seed = () =>
    run(process.execPath, ['scripts/seed-starter.mjs'], {
      env: { ...process.env, NODE_ENV: 'test', DATABASE_URL: database.url },
      windowsHide: true,
    });
  try {
    await seed();
    const workspace = async () =>
      (
        await database.pool.query<{ id: string; name: string }>(
          "select id, name from organization where slug = 'welle'",
        )
      ).rows;
    const [original] = await workspace();
    await seed();
    expect(await workspace()).toEqual([
      { id: original.id, name: 'Welle' },
    ]);
    await database.pool.query(
      'update organization set name = $2 where id = $1',
      [original.id, 'Edited workspace'],
    );
    await seed();

    expect(await workspace()).toEqual([
      { id: original.id, name: 'Edited workspace' },
    ]);
    const { rows } = await database.pool.query<{ count: number }>(
      'select count(*)::int as count from quote where organization_id = $1',
      [original.id],
    );
    expect(rows[0].count).toBe(2);
  } finally {
    await database.close();
  }
});
