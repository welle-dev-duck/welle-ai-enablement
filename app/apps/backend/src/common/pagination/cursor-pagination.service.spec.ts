import { randomUUIDv7 } from 'node:crypto';

import { BadRequestException } from '@nestjs/common';

import { CursorPaginationService } from './cursor-pagination.service.js';

describe('CursorPaginationService', () => {
  const pagination = new CursorPaginationService();

  it('round-trips a UUIDv7 cursor', () => {
    const id = randomUUIDv7();
    expect(pagination.parse(pagination.fromId(id))).toBe(id);
  });

  it('rejects malformed and UUIDv4 cursors', () => {
    expect(() => pagination.parse('broken')).toThrow(BadRequestException);
    expect(() =>
      pagination.parse('00000000-0000-4000-8000-000000000000'),
    ).toThrow(BadRequestException);
  });

  it('returns limit records and a next cursor from limit plus one rows', () => {
    const records = [
      { id: randomUUIDv7() },
      { id: randomUUIDv7() },
      { id: randomUUIDv7() },
    ];
    const page = pagination.createResponse(
      records,
      pagination.window({ limit: 2 }),
      12,
    );
    expect(page.data).toHaveLength(2);
    expect(page.pagination.has_next_page).toBe(true);
    expect(pagination.parse(page.pagination.next_cursor!)).toBe(records[1]!.id);
    expect(page.pagination.total_count).toBe(12);
  });

  it('returns an empty data array without throwing', () => {
    expect(
      pagination.createResponse([], pagination.window({ limit: 20 }), 0),
    ).toEqual({
      data: [],
      pagination: {
        has_next_page: false,
        next_cursor: null,
        previous_cursor: null,
        page_size: 0,
        total_count: 0,
      },
    });
  });
});
