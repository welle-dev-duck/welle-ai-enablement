import { describe, it, expect } from 'vitest';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { stringify } from 'qs-esm';
import { ListWorkspaceDto } from '../dtos/workspace-query.request.dto.js';
import { parseQuery } from './parse-query.js';
import { listFilter } from './list-filter.js';
import { pgTable, text, boolean } from 'drizzle-orm/pg-core';
describe('nested query transport', () => {
  it('keeps nested predicates intact through DTO transformation', async () => {
    const query = parseQuery(
      stringify({
        where: {
          and: [
            { name: { contains: 'gartenweg' } },
            { archived: { not_in: [true] } },
          ],
        },
      }),
    );
    const dto = plainToInstance(ListWorkspaceDto, query);
    expect(
      await validate(dto, { whitelist: true, forbidNonWhitelisted: true }),
    ).toEqual([]);
    const table = pgTable('test', { name: text(), archived: boolean() });
    expect(() =>
      listFilter(dto.where, {
        name: { column: table.name },
        archived: { column: table.archived, boolean: true },
      }),
    ).not.toThrow();
  });
});
