export const DocumentLanguage = { GERMAN: 'de', ENGLISH: 'en' } as const;
export type DocumentLanguage =
  (typeof DocumentLanguage)[keyof typeof DocumentLanguage];
