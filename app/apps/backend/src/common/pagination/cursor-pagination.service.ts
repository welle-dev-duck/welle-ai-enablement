import { BadRequestException, Injectable } from '@nestjs/common';
import { isUUID } from 'class-validator';

import type { PaginatedResponseDto } from '../dtos/paginated.response.dto.js';
import type { CursorPaginationRequestDto } from '../dtos/cursor-pagination.request.dto.js';
import type { CursorWindow } from '../types/cursor-window.types.js';

@Injectable()
export class CursorPaginationService {
  parse(cursor?: string) {
    if (!cursor) {
      return null;
    }

    if (!isUUID(cursor, '7'))
      throw new BadRequestException('Invalid pagination cursor.');
    return cursor.toLowerCase();
  }

  fromId(id: string) {
    if (!isUUID(id, '7')) {
      throw new BadRequestException('Pagination keys must be UUIDv7.');
    }
    return id;
  }

  window(input: CursorPaginationRequestDto): CursorWindow {
    if (input.cursor !== undefined && input.before !== undefined)
      throw new BadRequestException('Choose either cursor or before.');
    return {
      anchor: this.parse(input.before ?? input.cursor),
      backwards: input.before !== undefined,
      limit: input.limit ?? 10,
    };
  }

  createResponse<T extends { id: string }>(
    records: T[],
    { anchor, backwards, limit }: CursorWindow,
    totalCount: number,
  ): PaginatedResponseDto<T> {
    const hasMore = records.length > limit;
    const data = records.slice(0, limit);
    if (backwards) data.reverse();
    const hasOlder = backwards ? Boolean(anchor) : hasMore;
    const hasNewer = backwards ? hasMore : Boolean(anchor);
    const next = hasOlder ? (data.at(-1)?.id ?? anchor) : null;
    const previous = hasNewer ? (data[0]?.id ?? anchor) : null;
    return {
      data,
      pagination: {
        has_next_page: Boolean(next),
        next_cursor: next ? this.fromId(next) : null,
        previous_cursor: previous ? this.fromId(previous) : null,
        page_size: data.length,
        total_count: totalCount,
      },
    };
  }
}
