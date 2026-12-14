import type { MessageKey, Translate } from "./message.types";
export function createTranslator(
  lookup: (key: MessageKey, values?: Record<string, string | number>) => string,
  hasKey: (key: string) => boolean,
): Translate {
  const translate = (
    key: MessageKey,
    values?: Record<string, string | number>,
  ) => lookup(key, values);
  return Object.assign(translate, {
    dynamic: (key: string, values?: Record<string, string | number>) =>
      hasKey(key)
        ? lookup(key as MessageKey, values)
        : /^(app|errors|marketing)\./.test(key)
          ? lookup("errors.api.internal")
          : key,
  });
}
