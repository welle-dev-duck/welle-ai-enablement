import type { AnyColumn } from 'drizzle-orm';
export const FilterOperators = [
  'equals',
  'not_equals',
  'contains',
  'in',
  'not_in',
] as const;
export type FilterField = {
  column: AnyColumn;
  values?: readonly string[];
  boolean?: boolean;
};
export type FilterFields = Record<string, FilterField>;
