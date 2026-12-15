import type { AuthService } from '@thallesp/nestjs-better-auth';
import { randomUUIDv7 } from 'node:crypto';
import type { TestFixture } from './test.types.js';

// Substitute only external exchanges. Better Auth still owns state, callback,
// identity linking and session cookies, including the subsequent host transfer.
export async function testProviders(auth: AuthService) {
  const { socialProviders } = await auth.instance.$context;
  const codes = new Map<string, TestFixture['owner']>();
  const tokens = new Map<string, TestFixture['owner']>();
  for (const provider of socialProviders) {
    provider.validateAuthorizationCode = async ({ code }) => {
      const user = codes.get(code);
      if (!user) return null;
      codes.delete(code);
      const accessToken = randomUUIDv7();
      tokens.set(accessToken, user);
      return { accessToken };
    };
    provider.getUserInfo = async ({ accessToken }) => {
      if (!accessToken) return null;
      const identity = tokens.get(accessToken);
      if (!identity) return null;
      tokens.delete(accessToken);
      const user = {
        email: identity.email,
        emailVerified: true,
        name: 'Test Estimator',
      };
      return {
        user,
        data: { sub: identity.id, email: user.email, email_verified: true },
      };
    };
  }
  return (user: TestFixture['owner']) => {
    const code = randomUUIDv7();
    codes.set(code, user);
    return code;
  };
}
