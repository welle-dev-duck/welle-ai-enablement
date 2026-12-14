import { betterAuth, type BetterAuthOptions } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin, emailOTP, organization } from 'better-auth/plugins';

import { RetiredPasswordPaths } from './types/email-otp.types.js';
import { randomUUIDv7 } from 'node:crypto';
import { organizationCountrySchema } from '../common/types/country.types.js';
import { preferredLocaleField } from '../common/types/locale.types.js';

const options = {
  user: { additionalFields: { preferredLocale: preferredLocaleField } },
  advanced: {
    database: { generateId: () => randomUUIDv7() },
  },
  database: drizzleAdapter(
    {},
    {
      provider: 'pg',
    },
  ),
  disabledPaths: [...RetiredPasswordPaths],
  plugins: [
    emailOTP({
      storeOTP: 'hashed',
      changeEmail: { enabled: true, verifyCurrentEmail: true },
      async sendVerificationOTP() {
        throw new Error('Email delivery is provided by the Nest auth module.');
      },
    }),
    admin(),
    organization({ schema: organizationCountrySchema }),
  ],
} satisfies BetterAuthOptions;

export const auth = betterAuth(options);
