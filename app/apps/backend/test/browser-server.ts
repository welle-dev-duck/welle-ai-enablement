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
  server = await createTestApplication(db);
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
    async (_req: express.Request, res: express.Response) => {
      try {
        const fixture = await db.seed();
        if (!capacity) {
          res.json(fixture);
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
