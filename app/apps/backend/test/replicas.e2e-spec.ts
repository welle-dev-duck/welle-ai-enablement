import { spawn, type ChildProcess } from 'node:child_process';
import { once } from 'node:events';
import { createServer as createHttpServer } from 'node:http';
import {
  createConnection,
  createServer,
  type AddressInfo,
  type Socket,
} from 'node:net';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import request from 'supertest';
import { signInWithOtp } from './support/email-otp.js';
import { createTestApplication } from './support/test-application.js';
import { TestDatabase } from './support/test-database.js';
import { TestSettings } from './support/test.types.js';

const loopback = '127.0.0.1';

async function listen(server: ReturnType<typeof createServer>) {
  server.listen(0, loopback);
  await once(server, 'listening');
  return (server.address() as AddressInfo).port;
}

it('enforces shared quotas, RBAC and asset access across two HTTP replicas', async () => {
  const database = await new TestDatabase().start();
  const children: ChildProcess[] = [];
  const redisSockets = new Set<Socket>();
  let redisAvailable = true;
  const redisProxy = createServer((client) => {
    if (!redisAvailable) {
      client.destroy();
      return;
    }
    const redis = createConnection({ port: 56380, host: loopback });
    client.pipe(redis).pipe(client);
    for (const [source, other] of [
      [client, redis],
      [redis, client],
    ]) {
      redisSockets.add(source);
      source.on('error', () => other.destroy());
      source.on('close', () => {
        redisSockets.delete(source);
        other.destroy();
      });
    }
  });
  const replicas: number[] = [];
  let nextReplica = 0;
  const edge = createHttpServer(async (req, res) => {
    const replica = nextReplica++ % replicas.length;
    const headers = new Headers();
    for (const [name, value] of Object.entries(req.headers)) {
      if (value)
        headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    }
    headers.delete('host');
    headers.delete('connection');
    headers.set('x-forwarded-for', '198.19.250.18');
    headers.set('x-forwarded-proto', 'http');
    try {
      const body: Buffer[] = [];
      for await (const chunk of req) body.push(chunk);
      const response = await fetch(
        `http://${loopback}:${replicas[replica]}${req.url}`,
        {
          method: req.method,
          headers,
          ...(body.length ? { body: Buffer.concat(body) } : {}),
          signal: AbortSignal.timeout(3000),
        },
      );
      for (const [key, value] of response.headers) res.setHeader(key, value);
      res.setHeader('x-test-replica', String(replica));
      res
        .writeHead(response.status)
        .end(Buffer.from(await response.arrayBuffer()));
    } catch (error) {
      res.writeHead(502).end(String(error));
    }
  });
  try {
    const fixture = await database.seed();
    const setup = await createTestApplication(database);
    let ownerCookie: string;
    let memberCookie: string;
    try {
      await setup.app.init();
      const signIn = async (email: string, address: string) => {
        const agent = request
          .agent(setup.app.getHttpServer())
          .set('Origin', TestSettings.WEB_ORIGIN)
          .set('X-Forwarded-For', address);
        const response = await signInWithOtp(agent, email, setup);
        return (response.headers['set-cookie'] as unknown as string[])
          .map((cookie) => cookie.split(';', 1)[0])
          .join('; ');
      };
      ownerCookie = await signIn(fixture.owner.email, '198.19.251.1');
      memberCookie = await signIn(fixture.member.email, '198.19.251.2');
    } finally {
      await setup.close();
    }

    const edgePort = await listen(edge);
    const redisPort = await listen(redisProxy);
    const origin = `http://${loopback}:${edgePort}`;
    const bootstrap = pathToFileURL(resolve('dist/bootstrap.js')).href;
    const script = `
      const { startApplication } = await import(${JSON.stringify(bootstrap)});
      const app = await startApplication();
      process.once('message', async () => {
        await app.close();
        process.exit(0);
      });
      process.send(app.getHttpServer().address().port);
    `;
    const startReplica = async () => {
      const reservation = createServer();
      const reservedPort = await listen(reservation);
      await new Promise<void>((done) => reservation.close(() => done()));
      const child = spawn(
        process.execPath,
        ['--input-type=module', '--eval', script],
        {
          windowsHide: true,
          stdio: ['ignore', 'ignore', 'inherit', 'ipc'],
          env: {
            ...process.env,
            PROCESS_ROLE: 'http',
            PORT: String(reservedPort),
            AUTH_BASE_URL: origin + '/api/auth',
            REDIS_URL: `redis://${loopback}:${redisPort}`,
            RATE_LIMIT_DRIVER: 'redis',
            RATE_LIMIT_NAMESPACE: database.id,
          },
        },
      );
      children.push(child);
      const [port] = await once(child, 'message', {
        signal: AbortSignal.timeout(TestSettings.PROCESS_START_TIMEOUT_MS),
      });
      return Number(port);
    };
    replicas.push(...(await Promise.all([startReplica(), startReplica()])));
    const api = request(origin);
    const uploadTarget = '/api/brandings/logo/upload-url';
    const uploadAs = (cookie: string) =>
      api
        .post(uploadTarget)
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('Cookie', cookie)
        .send({ content_type: 'image/png' });
    const failSignIn = (spoofedAddress: string) =>
      api
        .post('/api/auth/sign-in/email-otp')
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('X-Forwarded-For', spoofedAddress)
        .send({ email: fixture.newcomer.email, otp: '000000' });
    await vi.waitFor(() => api.get('/api/health/ready').expect(200));
    const failures = await Promise.all(
      Array.from({ length: 8 }, (_, index) =>
        failSignIn(`203.0.113.${index + 1}`),
      ),
    );
    expect(
      new Set(failures.map((response) => response.headers['x-test-replica']))
        .size,
    ).toBe(2);
    expect(failures.map(({ status }) => status).sort((a, b) => a - b)).toEqual([
      400, 400, 400, 429, 429, 429, 429, 429,
    ]);

    const target = await uploadAs(ownerCookie).expect(201);
    const upload = new URL(target.body.url);
    const png = await sharp({
      create: { width: 16, height: 16, channels: 4, background: '#245542' },
    })
      .png()
      .toBuffer();
    const stored = await api
      .put(upload.pathname + upload.search)
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('Cookie', ownerCookie)
      .set(target.body.headers)
      .send(png)
      .expect(200);
    expect(stored.headers['x-test-replica']).not.toBe(
      target.headers['x-test-replica'],
    );
    const { body: branding } = await api
      .patch('/api/brandings')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('Cookie', ownerCookie)
      .send({ logo_upload_intent_id: target.body.upload_intent_id })
      .expect(200);
    const logo = new URL(branding.logo_url);
    for (let count = 0; count < 2; count++) {
      const download = await api
        .get(logo.pathname + logo.search)
        .set('Cookie', ownerCookie)
        .expect(200);
      expect(download.body).toEqual(png);
    }

    const targets = await Promise.all(
      Array.from({ length: 13 }, () => uploadAs(ownerCookie)),
    );
    expect(targets.filter(({ status }) => status === 201)).toHaveLength(9);
    expect(targets.filter(({ status }) => status === 429)).toHaveLength(4);
    await uploadAs(memberCookie).expect(403);
    await uploadAs(memberCookie).expect(403);

    for (const [cookie, person] of [
      [ownerCookie, fixture.owner],
      [memberCookie, fixture.member],
    ] as const) {
      for (let count = 0; count < 60; count++) {
        const session = await api
          .get('/api/auth/get-session')
          .set('Cookie', cookie)
          .expect(200);
        expect(session.body.user.id).toBe(person.id);
      }
    }
    redisAvailable = false;
    for (const socket of redisSockets) socket.destroy();
    await api.get('/api/health/live').expect(200);
    await api.get('/api/health/ready').expect(503);
    await api
      .get('/api/auth/get-session')
      .set('Cookie', ownerCookie)
      .expect(200);
    await failSignIn('203.0.113.1').expect(503);
    await api
      .post('/api/auth/email-otp/send-verification-otp')
      .set('Origin', TestSettings.WEB_ORIGIN)
      .send({ email: fixture.newcomer.email, type: 'sign-in' })
      .expect(503);
    await uploadAs(ownerCookie).expect(503);

    redisAvailable = true;
    await vi.waitFor(() => api.get('/api/health/ready').expect(200), {
      timeout: 5000,
    });
    await vi.waitFor(() => uploadAs(ownerCookie).expect(429), {
      timeout: 5000,
    });
  } finally {
    edge.close();
    redisProxy.close();
    for (const socket of redisSockets) socket.destroy();
    await Promise.all(
      children.map(async (child) => {
        if (child.exitCode !== null || child.signalCode !== null) return;
        const exited = once(child, 'exit', {
          signal: AbortSignal.timeout(5000),
        });
        if (child.connected) child.send('shutdown');
        else child.kill();
        await exited.catch(() => child.kill());
      }),
    );
    await database.close();
  }
}, 90000);
