export const locales = ["hu"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "hu";
export const localeCookie = "welle-locale";
export const formatLocales = { hu: "hu-HU" } as const;
export function resolveLocale(value: unknown): Locale {
  return locales.find((locale) => locale === value) ?? defaultLocale;
}
