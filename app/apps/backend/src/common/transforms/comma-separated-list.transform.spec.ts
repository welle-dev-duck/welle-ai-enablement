import { describe, expect, it } from 'vitest';

import { commaSeparatedList } from './comma-separated-list.transform.js';

describe(commaSeparatedList.name, () => {
  it('parses, trims, and deduplicates comma-separated query values', () => {
    expect(commaSeparatedList(['todos, artists', 'todos'])).toEqual([
      'todos',
      'artists',
    ]);
  });

  it('removes empty entries', () => {
    expect(commaSeparatedList('todos, ,')).toEqual(['todos']);
  });
});
