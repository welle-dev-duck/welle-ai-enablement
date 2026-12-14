import { testAdminUrl, TestDatabase, cleanupTestRun } from './test-database.js';

describe('test infrastructure safety boundaries', () => {
  it('defaults to the dedicated control database regardless of the application database URL', () => {
    vi.stubEnv('TEST_DATABASE_ADMIN_URL', undefined);
    vi.stubEnv(
      'DATABASE_URL',
      'postgresql://production:secret@database.example.com/production',
    );
    expect(testAdminUrl().pathname).toBe('/welle_test_control');
    expect(testAdminUrl().hostname).toBe('127.0.0.1');
  });
  it.each([
    'postgresql://welle_test:password@db.example.com/welle_test_control',
    'postgresql://welle_test:password@127.0.0.1/development',
    'postgresql://postgres:password@127.0.0.1/welle_test_control',
  ])(
    'refuses non-test database configurations before any connection: %s',
    (url) => {
      vi.stubEnv('TEST_DATABASE_ADMIN_URL', url);
      expect(() => testAdminUrl()).toThrow('dedicated loopback');
    },
  );
  it('rejects invalid run identifiers before constructing names or cleanup paths', async () => {
    expect(() => new TestDatabase('../../development')).toThrow('UUIDv7');
    await expect(
      cleanupTestRun('00000000-0000-4000-8000-000000000000'),
    ).rejects.toThrow('UUIDv7');
  });
});
