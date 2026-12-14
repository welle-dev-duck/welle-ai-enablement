export const ThemeChoice = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system",
} as const;
export type ThemeChoice = (typeof ThemeChoice)[keyof typeof ThemeChoice];
export const ThemeStorage = {
  KEY: "welle.theme",
  EVENT: "welle-theme",
} as const;
