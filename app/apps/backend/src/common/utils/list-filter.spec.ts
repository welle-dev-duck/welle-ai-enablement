import { describe, expect, it } from 'vitest';
import { PgDialect, pgTable, text, boolean } from 'drizzle-orm/pg-core';
import { listFilter } from './list-filter.js';
const table = pgTable('filter_test', { name: text(), archived: boolean() });
const fields = {
  name: { column: table.name },
  archived: { column: table.archived, boolean: true },
};
describe('list filter', () => {
  it('compiles nested predicates with bound parameters', () => {
    const filter = listFilter(
      JSON.stringify({
        and: [
          { name: { in: ["O'Reilly", 'Müller'] } },
          {
            or: [
              { archived: { equals: false } },
              { name: { contains: '50%' } },
            ],
          },
        ],
      }),
      fields,
    )!;
    const query = new PgDialect().sqlToQuery(filter);
    expect(query.sql).toContain(' in ');
    expect(query.sql).toContain(' or ');
    expect(query.sql).not.toContain("O'Reilly");
    expect(query.params).toContain('%50\\%%');
  });
  it.each([
    { organizationId: { equals: 'other' } },
    { name: { raw: '1=1' } },
    { or: [] },
    { archived: { equals: 'invalid' } },
    { name: { in: [] } },
  ])('rejects malformed or forbidden predicates %j', (value) => {
    expect(() => listFilter(JSON.stringify(value), fields)).toThrow();
  });
  it('bounds recursion', () => {
    let value: unknown = { name: { equals: 'x' } };
    for (let i = 0; i < 7; i++) value = { or: [value] };
    expect(() => listFilter(JSON.stringify(value), fields)).toThrow();
  });
});
