import { readTrustedProxies, validateEnvironment } from './environment.js';

const validEnvironment = {
  BETTER_AUTH_SECRET: 'unit-test-auth-secret-32-characters-long',
  AUTH_BASE_URL: 'http://localhost:3000',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/database',
  RABBITMQ_URL: 'amqp://user:password@localhost:5672',
  REDIS_URL: 'redis://localhost:6379',
  S3_ACCESS_KEY_ID: 'access-key',
  S3_BUCKET: 'bucket',
  S3_ENDPOINT: 'http://localhost:8333',
  S3_REGION: 'us-east-1',
  S3_SECRET_ACCESS_KEY: 'secret-key',
  WEB_URL: 'http://localhost:3001',
};

describe('validateEnvironment', () => {
  it('accepts a complete environment', () => {
    expect(validateEnvironment(validEnvironment)).toMatchObject(
      validEnvironment,
    );
  });

  it('rejects missing required values', () => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, DATABASE_URL: '' }),
    ).toThrow('DATABASE_URL is required.');
  });

  it('rejects invalid URLs', () => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, WEB_URL: 'not-a-url' }),
    ).toThrow('WEB_URL must be a valid URL.');
  });

  it('accepts trusted proxy addresses and ranges', () => {
    expect(
      validateEnvironment({
        ...validEnvironment,
        AUTH_TRUSTED_PROXIES: '127.0.0.1, 10.0.0.0/8, ::1',
      }).AUTH_TRUSTED_PROXIES,
    ).toBe('127.0.0.1, 10.0.0.0/8, ::1');
  });

  it('rejects trusted proxy values that are not IP addresses or CIDR ranges', () => {
    expect(() =>
      validateEnvironment({
        ...validEnvironment,
        AUTH_TRUSTED_PROXIES: 'localhost',
      }),
    ).toThrow(
      'AUTH_TRUSTED_PROXIES must be a comma-separated list of IP addresses or CIDR ranges.',
    );
  });

  it('defaults trusted proxies to localhost when unset', () => {
    expect(readTrustedProxies(undefined)).toEqual(['127.0.0.1']);
    expect(readTrustedProxies('127.0.0.1, 10.0.0.0/8')).toEqual([
      '127.0.0.1',
      '10.0.0.0/8',
    ]);
  });

  it('requires a Redis URL and an explicit shared namespace in Redis limiter mode', () => {
    expect(() =>
      validateEnvironment({
        ...validEnvironment,
        CACHE_DRIVER: 'memory',
        RATE_LIMIT_DRIVER: 'redis',
        REDIS_URL: '',
      }),
    ).toThrow(/REDIS_URL.*RATE_LIMIT_NAMESPACE/);
    expect(
      validateEnvironment({
        ...validEnvironment,
        RATE_LIMIT_DRIVER: 'redis',
        RATE_LIMIT_NAMESPACE: 'shared-test',
      }).RATE_LIMIT_NAMESPACE,
    ).toBe('shared-test');
  });

  it('rejects invalid booleans and durations', () => {
    expect(() =>
      validateEnvironment({ ...validEnvironment, S3_FORCE_PATH_STYLE: 'yes' }),
    ).toThrow('S3_FORCE_PATH_STYLE must be true or false.');
    expect(() =>
      validateEnvironment({
        ...validEnvironment,
        FILE_UPLOAD_RETENTION_SECONDS: '0',
      }),
    ).toThrow('FILE_UPLOAD_RETENTION_SECONDS must be a positive integer.');
  });
});
