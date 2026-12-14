import { z } from 'zod';

export const Locale = { HUNGARIAN: 'hu' } as const;
export type Locale = (typeof Locale)[keyof typeof Locale];
export const localeSchema = z.enum(Locale);
export const preferredLocaleField = {
  type: 'string',
  required: false,
  defaultValue: Locale.HUNGARIAN,
  input: true,
  validator: { input: localeSchema },
} as const;
