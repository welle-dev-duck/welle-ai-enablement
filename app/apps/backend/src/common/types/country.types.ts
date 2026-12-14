import countries from 'i18n-iso-countries';
import { z } from 'zod';

export const DefaultOrganizationCountry = 'HU' as const;

export const countryCodeSchema = z
  .string()
  .regex(/^[A-Z]{2}$/)
  .refine(
    (code) => countries.isValid(code),
    'Choose a valid ISO 3166-1 alpha-2 country code.',
  );
export const organizationCountryField = {
  type: 'string',
  required: true,
  input: true,
  validator: { input: countryCodeSchema },
} as const;
export const organizationSettingsSchema = z.object({
  country: countryCodeSchema.optional(),
  defaultVatRate: z.number().int().min(0).max(10000).nullable().optional(),
});
export const organizationCountrySchema = {
  organization: {
    additionalFields: {
      country: organizationCountryField,
      defaultVatRate: {
        type: 'number',
        required: false,
        input: true,
        validator: { input: z.number().int().min(0).max(10000).nullable() },
      },
    },
  },
} as const;
