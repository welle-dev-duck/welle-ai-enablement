import { BadRequestException } from '@nestjs/common';
import {
  and,
  or,
  eq,
  ne,
  ilike,
  inArray,
  notInArray,
  type SQL,
} from 'drizzle-orm';
import {
  FilterOperators,
  type FilterFields,
} from '../types/list-filter.types.js';

/** Bounded, allow-listed predicates. Tenant constraints must be ANDed outside this tree. */
export function listFilter(
  raw: unknown,
  fields: FilterFields,
): SQL | undefined {
  if (!raw) return undefined;
  let nodes = 0;
  function parse(value: unknown, depth = 0): SQL {
    if (
      ++nodes > 50 ||
      depth > 5 ||
      !value ||
      typeof value !== 'object' ||
      Array.isArray(value)
    )
      throw new Error();
    const entries = Object.entries(value);
    if (!entries.length) throw new Error();
    const parts = entries.map(([key, predicate]): SQL => {
      if (key === 'and' || key === 'or') {
        if (
          !Array.isArray(predicate) ||
          !predicate.length ||
          predicate.length > 20
        )
          throw new Error();
        const children = predicate.map((child) => parse(child, depth + 1));
        return (key === 'and' ? and(...children) : or(...children))!;
      }
      const field = Object.hasOwn(fields, key) ? fields[key] : undefined;
      if (
        !field ||
        !predicate ||
        typeof predicate !== 'object' ||
        Array.isArray(predicate)
      )
        throw new Error();
      const operations = Object.entries(predicate);
      if (!operations.length) throw new Error();
      return and(
        ...operations.map(([operator, operand]) => {
          if (
            !FilterOperators.includes(
              operator as (typeof FilterOperators)[number],
            )
          )
            throw new Error();
          const check = (item: unknown): string | boolean => {
            if (field.boolean) {
              if (item === 'true') return true;
              if (item === 'false') return false;
              if (typeof item !== 'boolean') throw new Error();
              return item;
            }
            if (
              typeof item !== 'string' ||
              item.length > 200 ||
              (field.values && !field.values.includes(item))
            )
              throw new Error();
            return item;
          };
          if (operator === 'in' || operator === 'not_in') {
            if (
              !Array.isArray(operand) ||
              !operand.length ||
              operand.length > 30
            )
              throw new Error();
            const values = operand.map(check);
            return operator === 'in'
              ? inArray(field.column, values)
              : notInArray(field.column, values);
          }
          const item = check(operand);
          if (operator === 'contains') {
            if (typeof item !== 'string' || field.values) throw new Error();
            return ilike(field.column, `%${item.replace(/[\\%_]/g, '\\$&')}%`);
          }
          return operator === 'equals'
            ? eq(field.column, item)
            : ne(field.column, item);
        }),
      )!;
    });
    return and(...parts)!;
  }
  try {
    if (JSON.stringify(raw).length > 8000) throw new Error();
    return parse(typeof raw === 'string' ? JSON.parse(raw) : raw);
  } catch {
    throw new BadRequestException(
      'Invalid where filter. Use allowed fields and bounded equals, contains, in, not_in, and/or predicates.',
    );
  }
}
