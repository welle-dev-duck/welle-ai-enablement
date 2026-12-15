import { AuthService } from '@thallesp/nestjs-better-auth';
import { testProviders } from './support/social-providers.js';
import { pilotCatalog } from '../src/api/catalog/courses.hu.js';
import type * as express from 'express';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { observeCapacity, seedCapacity } from './support/capacity-fixture.js';
import { getDrizzleToken } from '@nestjs/drizzle';
import type { AppDatabase } from '../src/database/types/database.types.js';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

if (process.env.NODE_ENV !== 'test' || !process.env.E2E_CONTROL_TOKEN)
  throw new Error('Missing explicit browser-test environment.');
const db = await new TestDatabase().start();
const capacity = process.env.E2E_CAPACITY === '1';

let server: Awaited<ReturnType<typeof createTestApplication>> | undefined;
let capacityMetrics: ReturnType<typeof observeCapacity> | undefined;
let closing: Promise<void> | undefined;
function close() {
  return (closing ??= (async () => {
    try {
      capacityMetrics?.close();
      await server?.close();
    } finally {
      await db.close();
    }
  })());
}
process.once('SIGINT', () => {
  void close().finally(() => process.exit(0));
});
process.once('SIGTERM', () => {
  void close().finally(() => process.exit(0));
});
try {
  Object.assign(process.env, {
    GOOGLE_CLIENT_ID: 'test-google',
    GOOGLE_CLIENT_SECRET: 'test-google-secret',
    APPLE_CLIENT_ID: 'test-apple',
    APPLE_CLIENT_SECRET: 'test-apple-secret',
  });
  server = await createTestApplication(db);
  const issueCode = await testProviders(server.app.get(AuthService));
  const app = server.app.getHttpAdapter().getInstance();
  // Exists only in this test entry point, never in src/ or production builds.
  app.use(
    '/__e2e',
    (
      req: express.Request,
      res: express.Response,
      next: express.NextFunction,
    ) => {
      if (
        req.get('authorization') !== `Bearer ${process.env.E2E_CONTROL_TOKEN}`
      ) {
        res.sendStatus(404);
        return;
      }
      next();
    },
  );
  app.post(
    '/__e2e/fixtures',
    async (req: express.Request, res: express.Response) => {
      try {
        const fixture = await db.seed();
        if (req.query.staff === '1') {
          await db.pool.query(
            "insert into staff_permission(user_id,role) values ($1,'support'),($2,'super')",
            [fixture.newcomer.id, fixture.outsider.id],
          );
        }
        if (!capacity) {
          res.json(
            req.query.social === '1'
              ? {
                  ...fixture,
                  google: issueCode(fixture.owner),
                  apple: issueCode(fixture.newcomer),
                }
              : fixture,
          );
          return;
        }
        try {
          const quoteIds = await seedCapacity(db, fixture, {
            quotes: Number(process.env.E2E_QUOTES_PER_TENANT),
            lines: Number(process.env.E2E_LINES_PER_QUOTE),
            directory: Number(process.env.E2E_DIRECTORY_PER_TENANT),
            queueHistory: Number(process.env.E2E_HISTORY_PER_TENANT),
          });
          res.json({ ...fixture, quoteIds });
        } catch (error) {
          await db.cleanup(fixture.id);
          throw error;
        }
      } catch (error) {
        console.error(error);
        res.sendStatus(500);
      }
    },
  );
  app.post(
    '/__e2e/catalog/revise',
    async (_req: express.Request, res: express.Response) => {
      const revision = structuredClone(pilotCatalog);
      revision.version++;
      const course = revision.courses[0];
      course.slug = 'uj-alapozo';
      course.title = 'Átdolgozott alapozó';
      course.price = 12500;
      course.lessons[0].title = 'Új mintalecke';
      delete course.lessons[0].narration;
      course.chapters.reverse();
      revision.courses.reverse();
      await server!.importCatalog(revision);
      res.sendStatus(204);
    },
  );
  if (capacity) {
    const { QueueOperationsService } = await import(
      pathToFileURL(resolve('dist/queue/services/queue-operations.service.js'))
        .href
    );
    const pool = server.app.get<AppDatabase>(getDrizzleToken()).$client;
    capacityMetrics = observeCapacity(
      pool,
      server.app.get(QueueOperationsService),
    );
    const metrics = capacityMetrics;
    app.get(
      '/__e2e/capacity',
      async (_req: express.Request, res: express.Response) => {
        try {
          res.json(await metrics.sample());
        } catch (error) {
          console.error(error);
          res.sendStatus(503);
        }
      },
    );
  }
  app.delete(
    '/__e2e/fixtures/:id',
    async (req: express.Request, res: express.Response) => {
      try {
        await server?.flushJobs();
        await db.cleanup(String(req.params.id));
        res.sendStatus(204);
      } catch (error) {
        console.error(error);
        res.sendStatus(500);
      }
    },
  );
  app.get('/__e2e/mail', (req: express.Request, res: express.Response) => {
    res.json(server!.emails.filter((m) => m.to === req.query.to));
  });
  app.get('/__e2e/ready', (_req: express.Request, res: express.Response) =>
    res.json({ ready: true, run: db.name }),
  );
  app.post(
    '/__e2e/shutdown',
    async (_req: express.Request, res: express.Response) => {
      try {
        await db.assertClean();
        res.sendStatus(202);
      } catch (error) {
        console.error(error);
        res.sendStatus(500);
      } finally {
        setImmediate(() => {
          void close().finally(() => process.exit(0));
        });
      }
    },
  );
  await server.app.listen(4300, '127.0.0.1');
  console.log('Isolated browser-test backend ready.');
} catch (error) {
  await close();
  throw error;
}
