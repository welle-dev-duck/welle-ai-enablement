import messages from "../../messages/hu.json";
import type { MessageKey } from "./message.types";
export function isMessageKey(value: string): value is MessageKey {
  let current: unknown = messages;
  for (const part of value.split(".")) {
    if (
      !current ||
      typeof current !== "object" ||
      !Object.hasOwn(current, part)
    )
      return false;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string";
}
export function defaultMessage(
  key: string,
  values: Record<string, string | number> = {},
) {
  let current: unknown = messages;
  for (const part of key.split("."))
    current =
      current && typeof current === "object"
        ? (current as Record<string, unknown>)[part]
        : undefined;
  return (typeof current === "string" ? current : key).replace(
    /\{(\w+)\}/g,
    (_match, name) => String(values[name] ?? ""),
  );
}
