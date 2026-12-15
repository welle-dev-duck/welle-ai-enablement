export function entryQuery(search: Pick<URLSearchParams, "get">) {
  const result = new URLSearchParams();
  for (const key of ["course", "invitation", "callback", "reauth"]) {
    const value = search.get(key);
    if (value) result.set(key, value);
  }
  return result;
}
