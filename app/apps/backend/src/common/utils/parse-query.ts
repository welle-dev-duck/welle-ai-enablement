import { parse } from 'qs-esm';
/** Bound nested parsing before DTO validation and predicate compilation. */
export function parseQuery(value: string) {
  return parse(value, {
    depth: 12,
    parameterLimit: 250,
    arrayLimit: 30,
    allowPrototypes: false,
  });
}
