import { asc, desc, gt, lt, type AnyColumn } from 'drizzle-orm';
import type { CursorWindow } from '../../common/types/cursor-window.types.js';

export function cursorQuery(
  id: AnyColumn,
  { anchor, backwards }: CursorWindow,
) {
  return {
    predicate: anchor
      ? backwards
        ? gt(id, anchor)
        : lt(id, anchor)
      : undefined,
    order: backwards ? asc(id) : desc(id),
  };
}
