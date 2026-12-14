export function commaSeparatedList(value: unknown) {
  const values = Array.isArray(value) ? value : [value];

  return [
    ...new Set(
      values.flatMap((item) =>
        typeof item === 'string'
          ? item
              .split(',')
              .map((entry) => entry.trim())
              .filter(Boolean)
          : [item],
      ),
    ),
  ];
}
