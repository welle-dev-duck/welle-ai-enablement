import { z } from "zod";

export function pageCursor(
  query: Record<string, string | string[] | undefined>,
) {
  const cursor = z.uuidv7().safeParse(query.cursor);
  if (cursor.success) return "?cursor=" + cursor.data;
  const before = z.uuidv7().safeParse(query.before);
  return before.success ? "?before=" + before.data : "";
}
