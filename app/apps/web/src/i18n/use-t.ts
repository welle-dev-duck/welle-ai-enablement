"use client";
import { useCallback, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { createTranslator } from "./translate";

export function useT() {
  const messages = useTranslations();
  const lookup = useCallback(
    (key: string, values?: Record<string, string | number>) =>
      messages(key, values),
    [messages],
  );
  return useMemo(
    () => createTranslator(lookup, (key) => messages.has(key)),
    [lookup, messages],
  );
}

export { useLocale };
