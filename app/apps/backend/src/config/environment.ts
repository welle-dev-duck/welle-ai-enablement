import { isIP } from 'node:net';

import { plainToInstance } from 'class-transformer';
import {
  IsBooleanString,
  IsEnum,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  ValidateBy,
  ValidateIf,
  validateSync,
} from 'class-validator';

import { CacheBackend } from '../cache/types/cache.types.js';
import { QueueRouting } from '../queue/types/queue-routing.types.js';
import { RateLimitDriver } from '../rate-limit/types/rate-limit.types.js';
import { StorageBackend } from '../storage/types/storage-backend.types.js';
import { ProcessRole } from './types/process-role.types.js';

const positiveIntegerPattern = /^[1-9]\d*$/;
const defaultTrustedProxy = '127.0.0.1';

function isTrustedProxy(entry: string): boolean {
  const slash = entry.lastIndexOf('/');
  const address = slash === -1 ? entry : entry.slice(0, slash);
  const family = isIP(address);
  if (family === 0) {
    return false;
  }
  if (slash === -1) {
    return true;
  }
  const prefix = entry.slice(slash + 1);
  if (!/^\d+$/.test(prefix)) {
    return false;
  }
  return Number(prefix) <= (family === 4 ? 32 : 128);
}

function isTrustedProxyList(value: unknown): boolean {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }
  const entries = value.split(',').map((entry) => entry.trim());
  return entries.every((entry) => entry.length > 0 && isTrustedProxy(entry));
}

export function readTrustedProxies(value: string | undefined): string[] {
  return (value ?? defaultTrustedProxy)
    .split(',')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

export class EnvironmentVariables {
  @ValidateIf((environment: EnvironmentVariables) =>
    Boolean(environment.GOOGLE_CLIENT_ID || environment.GOOGLE_CLIENT_SECRET),
  )
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_ID?: string;

  @ValidateIf((environment: EnvironmentVariables) =>
    Boolean(environment.GOOGLE_CLIENT_ID || environment.GOOGLE_CLIENT_SECRET),
  )
  @IsString()
  @IsNotEmpty()
  GOOGLE_CLIENT_SECRET?: string;

  @ValidateIf((environment: EnvironmentVariables) =>
    Boolean(environment.APPLE_CLIENT_ID || environment.APPLE_CLIENT_SECRET),
  )
  @IsString()
  @IsNotEmpty()
  APPLE_CLIENT_ID?: string;

  @ValidateIf((environment: EnvironmentVariables) =>
    Boolean(environment.APPLE_CLIENT_ID || environment.APPLE_CLIENT_SECRET),
  )
  @IsString()
  @IsNotEmpty()
  APPLE_CLIENT_SECRET?: string;

  @IsString()
  @IsNotEmpty({ message: 'BETTER_AUTH_SECRET is required.' })
  BETTER_AUTH_SECRET!: string;

  @IsNotEmpty({ message: 'AUTH_BASE_URL is required.' })
  @IsUrl(
    {
      require_protocol: true,
      require_tld: false,
      protocols: ['http', 'https'],
    },
    { message: 'AUTH_BASE_URL must be a valid URL.' },
  )
  AUTH_BASE_URL!: string;

  @IsOptional()
  @IsString()
  @ValidateBy({
    name: 'isTrustedProxyList',
    validator: {
      validate: isTrustedProxyList,
      defaultMessage: () =>
        'AUTH_TRUSTED_PROXIES must be a comma-separated list of IP addresses or CIDR ranges.',
    },
  })
  AUTH_TRUSTED_PROXIES?: string;

  @IsString()
  @IsNotEmpty({ message: 'DATABASE_URL is required.' })
  @Matches(/^postgres(?:ql)?:\/\//, {
    message: 'DATABASE_URL must be a PostgreSQL connection URL.',
  })
  DATABASE_URL!: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.CACHE_DRIVER ?? CacheBackend.REDIS) === CacheBackend.REDIS ||
      environment.RATE_LIMIT_DRIVER === RateLimitDriver.REDIS,
  )
  @IsString()
  @IsNotEmpty({ message: 'REDIS_URL is required.' })
  @Matches(/^rediss?:\/\//, {
    message: 'REDIS_URL must be a Redis connection URL.',
  })
  REDIS_URL!: string;

  @IsOptional()
  @IsEnum(CacheBackend)
  CACHE_DRIVER?: CacheBackend;

  @IsOptional()
  @IsIn(Object.values(RateLimitDriver))
  RATE_LIMIT_DRIVER?: RateLimitDriver;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      environment.RATE_LIMIT_DRIVER === RateLimitDriver.REDIS ||
      environment.RATE_LIMIT_NAMESPACE !== undefined,
  )
  @Matches(/^[a-zA-Z0-9_-]+$/)
  RATE_LIMIT_NAMESPACE?: string;

  @IsOptional()
  @Matches(/^[a-zA-Z0-9_-]+$/)
  QUEUE_NAMESPACE?: string;

  @IsOptional()
  @IsIn(Object.values(ProcessRole))
  PROCESS_ROLE?: ProcessRole;

  @IsOptional()
  @IsIn(Object.values(QueueRouting))
  QUEUE_ROUTING?: QueueRouting;

  @IsOptional()
  @Matches(positiveIntegerPattern)
  QUEUE_RETENTION_HOURS?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern)
  QUEUE_PROBE_PORT?: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.STORAGE_DRIVER ?? StorageBackend.S3) === StorageBackend.S3,
  )
  @IsString()
  @IsNotEmpty({ message: 'S3_ACCESS_KEY_ID is required.' })
  S3_ACCESS_KEY_ID!: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.STORAGE_DRIVER ?? StorageBackend.S3) === StorageBackend.S3,
  )
  @IsString()
  @IsNotEmpty({ message: 'S3_BUCKET is required.' })
  S3_BUCKET!: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.STORAGE_DRIVER ?? StorageBackend.S3) === StorageBackend.S3,
  )
  @IsNotEmpty({ message: 'S3_ENDPOINT is required.' })
  @IsUrl(
    {
      require_protocol: true,
      require_tld: false,
      protocols: ['http', 'https'],
    },
    { message: 'S3_ENDPOINT must be a valid URL.' },
  )
  S3_ENDPOINT!: string;

  @IsOptional()
  @IsBooleanString({ message: 'S3_FORCE_PATH_STYLE must be true or false.' })
  S3_FORCE_PATH_STYLE?: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.STORAGE_DRIVER ?? StorageBackend.S3) === StorageBackend.S3,
  )
  @IsString()
  @IsNotEmpty({ message: 'S3_REGION is required.' })
  S3_REGION!: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      (environment.STORAGE_DRIVER ?? StorageBackend.S3) === StorageBackend.S3,
  )
  @IsString()
  @IsNotEmpty({ message: 'S3_SECRET_ACCESS_KEY is required.' })
  S3_SECRET_ACCESS_KEY!: string;

  @IsNotEmpty({ message: 'WEB_URL is required.' })
  @IsUrl(
    {
      require_protocol: true,
      require_tld: false,
      protocols: ['http', 'https'],
    },
    { message: 'WEB_URL must be a valid URL.' },
  )
  WEB_URL!: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message: 'FILE_UPLOAD_CLEANUP_INTERVAL_SECONDS must be a positive integer.',
  })
  FILE_UPLOAD_CLEANUP_INTERVAL_SECONDS?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message: 'FILE_UPLOAD_RETENTION_SECONDS must be a positive integer.',
  })
  FILE_UPLOAD_RETENTION_SECONDS?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message: 'PORT must be a positive integer.',
  })
  PORT?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message: 'CACHE_DEFAULT_TTL_SECONDS must be a positive integer.',
  })
  CACHE_DEFAULT_TTL_SECONDS?: string;

  @IsOptional()
  @IsEnum(StorageBackend)
  STORAGE_DRIVER?: StorageBackend;

  @IsOptional()
  @IsString()
  STORAGE_LOCAL_ROOT?: string;

  @ValidateIf(
    (environment: EnvironmentVariables) =>
      environment.STORAGE_DRIVER === StorageBackend.LOCAL,
  )
  @IsString()
  @IsNotEmpty()
  STORAGE_SIGNING_KEY?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message:
      'STORAGE_DOWNLOAD_URL_EXPIRES_IN_SECONDS must be a positive integer.',
  })
  STORAGE_DOWNLOAD_URL_EXPIRES_IN_SECONDS?: string;

  @IsOptional()
  @Matches(positiveIntegerPattern, {
    message:
      'STORAGE_UPLOAD_URL_EXPIRES_IN_SECONDS must be a positive integer.',
  })
  STORAGE_UPLOAD_URL_EXPIRES_IN_SECONDS?: string;
}

export function validateEnvironment(environment: Record<string, unknown>) {
  const validated = plainToInstance(EnvironmentVariables, environment);
  const errors = validateSync(validated, {
    skipMissingProperties: false,
    stopAtFirstError: false,
  });

  if (errors.length > 0) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    throw new Error(`Environment validation failed: ${messages.join(' ')}`);
  }

  return validated;
}
