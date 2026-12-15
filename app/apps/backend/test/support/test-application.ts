import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { trustedOrigins } from '../../src/config/web-origins.js';
import { parseQuery } from '../../src/common/utils/parse-query.js';
import { ValidationPipe } from '@nestjs/common';
import { NodeAdapter } from '@nestjs/platform-node';
import { Test } from '@nestjs/testing';
import { getDrizzleToken } from '@nestjs/drizzle';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { testRedisUrl, type TestDatabase } from './test-database.js';
import { TestSettings } from './test.types.js';
import type { SendEmailNotificationInput } from '../../src/notifications/types/email-notification.types.js';
const production = (file: string) =>
  import(pathToFileURL(resolve('dist', file)).href);
export async function createTestApplication(database: TestDatabase) {
  if (process.env.NODE_ENV !== 'test')
    throw new Error('The test harness requires NODE_ENV=test.');
  Object.assign(process.env, {
    DATABASE_URL: database.url,
    BETTER_AUTH_SECRET: TestSettings.AUTH_SECRET,
    AUTH_BASE_URL: TestSettings.BACKEND_ORIGIN + '/api/auth',
    AUTH_TRUSTED_PROXIES: '127.0.0.1',
    WEB_URL: TestSettings.WEB_ORIGIN,
    WELLE_PILOT: 'true',
    CACHE_DRIVER: 'memory',
    STORAGE_DRIVER: 'local',
    STORAGE_LOCAL_ROOT: database.storageRoot,
    STORAGE_SIGNING_KEY: 'isolated-test-storage-signing-key-32-characters',
    REDIS_URL: testRedisUrl().href,
    QUEUE_NAMESPACE: 'welle-test-' + database.id,
    PROCESS_ROLE: 'combined',
    QUEUE_ROUTING: process.env.E2E_QUEUE_ROUTING ?? 'legacy',
    FILE_UPLOAD_CLEANUP_INTERVAL_SECONDS: '3600',
  });
  const [{ AppModule }, { EMAIL_LOG_SINK }, { QueueService }] =
    await Promise.all([
      production('app.module.js'),
      production('notifications/notifications.tokens.js'),
      production('queue/queue.service.js'),
    ]);
  const emails: SendEmailNotificationInput[] = [];
  const builder = Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(EMAIL_LOG_SINK)
    .useValue({
      write: async (input: SendEmailNotificationInput) => {
        emails.push(input);
      },
    });
  const fixture = await builder.compile();
  const app = fixture.createNestApplication(
    new NodeAdapter({
      querystringParser: parseQuery,
      trustProxy: ['127.0.0.1'],
    }),
    { bodyParser: false },
  );
  app.enableCsrfProtection({
    trustedOrigins: trustedOrigins(app.get(ConfigService)),
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  let closed = false;
  return {
    app,
    emails,
    database,
    async importCatalog(input: unknown) {
      const { CatalogService } = await production(
        'api/catalog/services/catalog.service.js',
      );
      return app.get(CatalogService).synchronize(input);
    },
    async flushJobs(kind?: string) {
      const deadline = Date.now() + 15000;
      while (Date.now() < deadline) {
        await app.get(QueueService).dispatch();
        const pending = await database.pool.query(
          'SELECT count(*)::int AS count FROM work_outbox WHERE processed_at IS NULL AND failed_at IS NULL AND ($1::text IS NULL OR kind=$1)',
          [kind ?? null],
        );
        if (pending.rows[0].count === 0) return;
        await setTimeout(50);
      }
      throw new Error('Isolated background jobs did not finish.');
    },
    async close() {
      if (closed) return;
      closed = true;
      const pool = app.get(getDrizzleToken()).$client;
      try {
        await app.close();
      } finally {
        if (!pool.ended) await pool.end();
      }
    },
  };
}
