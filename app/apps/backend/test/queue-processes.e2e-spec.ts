import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUIDv7 } from 'node:crypto';
import { once } from 'node:events';
import {
  createConnection,
  createServer,
  type AddressInfo,
  type Socket,
} from 'node:net';
import { Queue } from 'bullmq';
import { pathToFileURL } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { resolve } from 'node:path';
import { ProcessRole } from '../src/config/types/process-role.types.js';
import { QueueName } from '../src/queue/types/queue-routing.types.js';
import { TestDatabase } from './support/test-database.js';
import { TestSettings } from './support/test.types.js';

const loopback = '127.0.0.1';

async function listen(server = createServer()) {
  server.listen(0, loopback);
  await once(server, 'listening');
  return (server.address() as AddressInfo).port;
}

it('runs separate HTTP, dispatcher, and worker processes through a Redis outage', async () => {
  const database = await new TestDatabase().start();
  const ports = Array.from({ length: 4 }, () => createServer());
  const sockets = new Set<Socket>();
  let redisAvailable = true;
  const proxy = createServer((client) => {
    if (!redisAvailable) {
      client.destroy();
      return;
    }
    const redis = createConnection({ port: 56380, host: loopback });
    sockets.add(client);
    sockets.add(redis);
    client.pipe(redis).pipe(client);
    for (const [source, other] of [
      [client, redis],
      [redis, client],
    ]) {
      source.on('error', () => other.destroy());
      source.on('close', () => {
        sockets.delete(source);
        other.destroy();
      });
    }
  });
  const children: ChildProcess[] = [];
  try {
    const redisPort = await listen(proxy);
    const [apiPort, dispatcherPort, workerPort, coldPort] = await Promise.all(
      ports.map(listen),
    );
    await Promise.all(
      ports.map(
        (server) => new Promise<void>((done) => server.close(() => done())),
      ),
    );
    const baseURL = `http://${loopback}:${apiPort}`;
    const run = (role: ProcessRole, probePort?: number) => {
      const bootstrap = pathToFileURL(resolve('dist/bootstrap.js')).href;
      const script = `
        const { startApplication } = await import(${JSON.stringify(bootstrap)});
        const application = startApplication();
        process.once('message', async () => {
          const app = await application;
          await app.close();
          process.exit(0);
        });
        await application;
      `;
      const child = spawn(
        process.execPath,
        ['--input-type=module', '--eval', script],
        {
          windowsHide: true,
          stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
          env: {
            ...process.env,
            NODE_ENV: 'test',
            PROCESS_ROLE: role,
            PORT: String(apiPort),
            ...(probePort ? { QUEUE_PROBE_PORT: String(probePort) } : {}),
            QUEUE_ROUTING: 'split',
            QUEUE_NAMESPACE: 'welle-test-' + database.id,
            REDIS_URL: `redis://${loopback}:${redisPort}`,
            DATABASE_URL: database.url,
            AUTH_BASE_URL: baseURL,
            AUTH_TRUSTED_PROXIES: loopback,
            BETTER_AUTH_SECRET: TestSettings.AUTH_SECRET,
            WEB_URL: TestSettings.WEB_ORIGIN,
            CACHE_DRIVER: 'memory',
            STORAGE_DRIVER: 'local',
            STORAGE_LOCAL_ROOT: database.storageRoot,
            STORAGE_SIGNING_KEY:
              'isolated-test-storage-signing-key-32-characters',
          },
        },
      );
      children.push(child);
      return child;
    };
    run(ProcessRole.HTTP);
    run(ProcessRole.DISPATCHER, dispatcherPort);
    const worker = run(ProcessRole.WORKER, workerPort);

    const probeRoots = [
      baseURL + '/api',
      `http://${loopback}:${dispatcherPort}`,
      `http://${loopback}:${workerPort}`,
    ];
    const expectProbes = async (
      path: string,
      status: number,
      timeout = 12000,
    ) => {
      await vi.waitFor(
        async () => {
          for (const root of probeRoots) {
            expect(
              (await fetch(root + path, { signal: AbortSignal.timeout(2000) }))
                .status,
            ).toBe(status);
          }
        },
        { timeout },
      );
    };
    await expectProbes(
      '/health/ready',
      200,
      TestSettings.PROCESS_START_TIMEOUT_MS,
    );
    expect((await fetch(probeRoots[2] + '/api/brandings')).status).toBe(404);
    redisAvailable = false;
    for (const socket of sockets) socket.destroy();
    await expectProbes('/health/ready', 503);
    await expectProbes('/health/live', 200);

    const publish = async () => {
      const email = `split.${randomUUIDv7()}@example.test`;
      const response = await fetch(
        baseURL + '/api/auth/email-otp/send-verification-otp',
        {
          method: 'POST',
          headers: {
            Origin: TestSettings.WEB_ORIGIN,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, type: 'sign-in' }),
        },
      );
      expect(response.status).toBe(200);
      return email;
    };
    const eventFor = async (email: string) =>
      (
        await database.pool.query(
          "select id, queue_name, delivered_at, processed_at from work_outbox where payload->>'to' = $1",
          [email],
        )
      ).rows[0];
    const email = await publish();
    const event = () => eventFor(email);
    const pending = await event();
    expect(pending).toMatchObject({
      queue_name: QueueName.FAST,
      processed_at: null,
    });

    const cold = run(ProcessRole.DISPATCHER, coldPort);
    const coldRoot = `http://${loopback}:${coldPort}`;
    await vi.waitFor(
      async () =>
        expect((await fetch(coldRoot + '/health/live')).status).toBe(200),
      { timeout: TestSettings.PROCESS_START_TIMEOUT_MS },
    );
    expect((await fetch(coldRoot + '/health/ready')).status).toBe(503);
    const coldExit = once(cold, 'exit', {
      signal: AbortSignal.timeout(8000),
    }).catch((cause) => {
      throw new Error(
        'The disconnected dispatcher did not exit after shutdown.',
        { cause },
      );
    });
    cold.send('shutdown');
    expect((await coldExit)[0]).toBe(0);

    redisAvailable = true;
    await database.pool.query(
      "update work_outbox set leased_until = now() - interval '1 second' where id = $1",
      [pending.id],
    );
    await expectProbes('/health/ready', 200);
    await vi.waitFor(
      async () => {
        expect(await event()).toMatchObject({
          id: pending.id,
          delivered_at: expect.any(Date),
          processed_at: expect.any(Date),
        });
      },
      { timeout: 12000 },
    );

    const transport = new Queue(QueueName.FAST, {
      prefix: 'welle-test-' + database.id,
      connection: { host: loopback, port: 56380 },
    });
    try {
      await transport.pause();
      const lastEmail = await publish();
      const lastEvent = await eventFor(lastEmail);
      await vi.waitFor(async () =>
        expect(await transport.getJob(lastEvent.id)).toBeDefined(),
      );
      const locked = await database.pool.connect();
      try {
        await locked.query('begin');
        await locked.query(
          'select id from work_outbox where id = $1 for update',
          [lastEvent.id],
        );
        await transport.resume();
        await vi.waitFor(async () =>
          expect(await (await transport.getJob(lastEvent.id))?.getState()).toBe(
            'active',
          ),
        );
        const gracefulExit = once(worker, 'exit', {
          signal: AbortSignal.timeout(8000),
        }).catch((cause) => {
          throw new Error(
            'The worker did not exit after its active event finished.',
            { cause },
          );
        });
        worker.send('shutdown');
        await delay(200);
        expect(worker.exitCode).toBeNull();
        await locked.query('commit');
        expect((await gracefulExit)[0]).toBe(0);
        expect((await eventFor(lastEmail)).processed_at).toBeInstanceOf(Date);
      } finally {
        await locked.query('rollback');
        locked.release();
      }
    } finally {
      await transport.close();
    }
  } finally {
    await Promise.all(
      children.map(async (child) => {
        if (child.exitCode !== null || child.signalCode !== null) return;
        const exited = once(child, 'exit');
        child.kill();
        await exited;
      }),
    );
    for (const socket of sockets) socket.destroy();
    await new Promise<void>((done) => proxy.close(() => done()));
    await database.close();
  }
}, 120000);
