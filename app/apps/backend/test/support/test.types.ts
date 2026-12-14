export const TestSettings = {
  ADMIN_URL:
    'postgresql://welle_test:welle_test@127.0.0.1:55433/welle_test_control',
  BACKEND_ORIGIN: 'http://127.0.0.1:4300',
  WEB_ORIGIN: 'http://127.0.0.1:4301',
  PROCESS_START_TIMEOUT_MS: 30000,
  AUTH_SECRET: 'isolated-test-auth-secret-at-least-32-characters',
  FIXED_DATE: '2026-01-15T12:00:00.000Z',
} as const;

export type CapacityFixtureSizes = {
  quotes: number;
  lines: number;
  directory: number;
  queueHistory: number;
};
export type TestFixture = {
  id: string;
  organizationId: string;
  otherOrganizationId: string;
  owner: { id: string; email: string };
  member: { id: string; email: string };
  outsider: { id: string; email: string };
  newcomer: { id: string; email: string };
  quoteId: string;
  foreignQuoteId: string;
  title: string;
  customerEmail: string;
};
