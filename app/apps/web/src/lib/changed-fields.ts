/** Preserve explicit null/empty values; omit only unchanged or undefined fields. */
export function changedFields<T extends object>(
  current: T,
  previous: object,
): Partial<T> {
  return Object.fromEntries(
    Object.entries(current).filter(
      ([key, value]) =>
        value !== undefined &&
        JSON.stringify(value) !== JSON.stringify(Reflect.get(previous, key)),
    ),
  ) as Partial<T>;
}
