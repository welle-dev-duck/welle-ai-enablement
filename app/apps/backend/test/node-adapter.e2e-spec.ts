import { signInWithOtp } from './support/email-otp.js';
import { LocalDisk } from '@nestjs/storage';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import request from 'supertest';
import sharp from 'sharp';
import { TestSettings } from './support/test.types.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';

describe('Native HTTP platform compatibility', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
  beforeAll(async () => {
    database = await new TestDatabase().start();
    application = await createTestApplication(database);
    await application.app.init();
  }, 60000);
  afterAll(async () => {
    await application?.close();
    await database?.close();
  });
  it('does not expose authenticated routes under a differently cased path', async () => {
    await request(application.app.getHttpServer())
      .get('/API/brandings')
      .expect(404);
    await request(application.app.getHttpServer())
      .get('/api/brandings')
      .expect(401);
  });
  it('preserves signed logo uploads, streaming downloads, range/cache headers and organization ownership', async () => {
    const fixture = await database.seed();
    try {
      const agent = (ip: string) =>
        request
          .agent(application.app.getHttpServer())
          .set('Origin', TestSettings.WEB_ORIGIN)
          .set('X-Forwarded-For', ip);
      const owner = agent('198.20.0.1');
      await signInWithOtp(owner, fixture.owner.email, application);
      const target = await owner
        .post('/api/brandings/logo/upload-url')
        .send({ content_type: 'image/png' })
        .expect(201);
      expect(target.body.upload_intent_id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
      const upload = new URL(target.body.url);
      const path = upload.pathname + upload.search;
      const bytes = await sharp({
        create: { width: 32, height: 32, channels: 4, background: '#245542' },
      })
        .png()
        .toBuffer();
      await owner.put(path).set(target.body.headers).send(bytes).expect(200);
      await owner.get(path).expect(403);
      const branding = {
        primary_color: '#245542',
        accent_color: '#fffefa',
        text_color: '#23392e',
        company_details: '',
        footer_text: 'Workshop footer',
        logo_upload_intent_id: target.body.upload_intent_id,
      };
      const outsider = agent('198.20.0.2');
      await signInWithOtp(outsider, fixture.outsider.email, application);
      await owner
        .post('/api/brandings/document-preview')
        .send(branding)
        .expect(201)
        .expect('Content-Type', /application\/pdf/);
      await outsider
        .post('/api/brandings/document-preview')
        .send(branding)
        .expect(400);
      await outsider.patch('/api/brandings').send(branding).expect(400);
      const member = agent('198.20.0.3');
      await signInWithOtp(member, fixture.member.email, application);
      await member
        .post('/api/brandings/logo/upload-url')
        .send({ content_type: 'image/png' })
        .expect(403);
      const saved = await owner
        .patch('/api/brandings')
        .send(branding)
        .expect(200);
      const { body: quote } = await owner
        .post('/api/quotes')
        .send({ title: fixture.title })
        .expect(201);
      const { body: presentation } = await owner
        .get(`/api/quotes/${quote.id}/presentation`)
        .expect(200);
      expect(presentation.logoDataUrl).toBe(
        `data:image/png;base64,${bytes.toString('base64')}`,
      );
      const download = new URL(saved.body.logo_url);
      const downloadPath = download.pathname + download.search;
      const file = await owner
        .get(downloadPath)
        .expect(200)
        .expect('Content-Type', /image\/png/)
        .expect('X-Content-Type-Options', 'nosniff');
      expect(file.body).toEqual(bytes);
      const replacementBytes = await sharp({
        create: { width: 32, height: 32, channels: 4, background: '#842020' },
      })
        .png()
        .toBuffer();
      await owner
        .put(path)
        .set(target.body.headers)
        .send(replacementBytes)
        .expect(200);
      expect((await owner.get(downloadPath).expect(200)).body).toEqual(bytes);
      await request(application.app.getHttpServer())
        .get(downloadPath)
        .expect(401);
      const range = await owner
        .get(downloadPath)
        .set('Range', 'bytes=0-7')
        .expect(206);
      expect(range.body).toEqual(bytes.subarray(0, 8));
      await owner
        .get(downloadPath)
        .set('If-None-Match', file.headers.etag)
        .expect(304);
      await owner.get(download.pathname).expect(403);
      const { body: expired } = await owner
        .post('/api/brandings/logo/upload-url')
        .send({ content_type: 'image/png' })
        .expect(201);
      await database.pool.query(
        "update storage_upload_intent set expires_at = now() - interval '1 minute' where id = $1",
        [expired.upload_intent_id],
      );
      await owner
        .post('/api/brandings/document-preview')
        .send({ ...branding, logo_upload_intent_id: expired.upload_intent_id })
        .expect(400);
      const { rows } = await database.pool.query<{ logo_key: string }>(
        'select logo_key from organization_branding where organization_id = $1',
        [fixture.organizationId],
      );
      await new LocalDisk({ root: database.storageRoot }).delete(
        rows[0].logo_key,
      );
      const { body: withoutLogo } = await owner
        .get(`/api/quotes/${quote.id}/presentation`)
        .expect(200);
      expect(withoutLogo.logoDataUrl).toBeNull();
      await owner
        .get(`/api/quotes/${quote.id}/document-preview`)
        .expect(200)
        .expect('Content-Type', /application\/pdf/);
    } finally {
      await database.cleanup(fixture.id);
    }
  });

  it('cleans up failed replacements and retired logos while preserving the attached logo', async () => {
    const fixture = await database.seed();
    const owner = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.20.1.1');
    try {
      await signInWithOtp(owner, fixture.owner.email, application);
      const upload = async (background: string) => {
        const { body: target } = await owner
          .post('/api/brandings/logo/upload-url')
          .send({ content_type: 'image/png' })
          .expect(201);
        const url = new URL(target.url);
        const bytes = await sharp({
          create: { width: 16, height: 16, channels: 4, background },
        })
          .png()
          .toBuffer();
        await owner
          .put(url.pathname + url.search)
          .set(target.headers)
          .send(bytes)
          .expect(200);
        return { id: target.upload_intent_id, bytes };
      };
      const original = await upload('#245542');
      await owner
        .patch('/api/brandings')
        .send({ logo_upload_intent_id: original.id })
        .expect(200);
      const replacement = await upload('#842020');
      const disk = new LocalDisk({ root: database.storageRoot });
      const { StorageService } = await import(
        pathToFileURL(resolve('dist/storage/storage.service.js')).href
      );
      const storage = application.app.get(StorageService);
      const {
        rows: [{ logo_key: attachedKey }],
      } = await database.pool.query<{ logo_key: string }>(
        'select logo_key from organization_branding where organization_id = $1',
        [fixture.organizationId],
      );
      const activeKeys = async () =>
        (
          await database.pool.query<{ key: string }>(
            'select key from storage_upload_intent where owner_id = $1 order by key',
            [fixture.organizationId],
          )
        ).rows.map(({ key }) => key);
      const before = await activeKeys();
      await database.pool.query(`
        create function reject_logo_replacement() returns trigger language plpgsql as $$
        begin
          raise exception 'test branding rollback';
        end;
        $$;
        create trigger reject_logo_replacement before update on organization_branding
        for each row execute function reject_logo_replacement();
      `);
      try {
        await owner
          .patch('/api/brandings')
          .send({ logo_upload_intent_id: replacement.id })
          .expect(500);
        const {
          body: { logo_url },
        } = await owner.get('/api/brandings').expect(200);
        const attached = new URL(logo_url);
        expect(
          (await owner.get(attached.pathname + attached.search).expect(200))
            .body,
        ).toEqual(original.bytes);
      } finally {
        await database.pool.query(
          'drop trigger reject_logo_replacement on organization_branding; drop function reject_logo_replacement()',
        );
      }
      const leasedKeys = await activeKeys();
      expect(leasedKeys).toEqual(expect.arrayContaining(before));
      expect(leasedKeys).toHaveLength(before.length + 1);
      expect(leasedKeys).not.toContain(attachedKey);
      expect(
        await Promise.all(leasedKeys.map((key) => disk.exists(key))),
      ).toEqual(leasedKeys.map(() => true));
      await database.pool.query(
        "update storage_upload_intent set expires_at = now() - interval '1 minute' where owner_id = $1",
        [fixture.organizationId],
      );
      await storage.cleanupExpiredUploads();
      expect(await activeKeys()).toEqual([]);
      expect(
        await Promise.all(leasedKeys.map((key) => disk.exists(key))),
      ).toEqual(leasedKeys.map(() => false));
      expect(await disk.exists(attachedKey)).toBe(true);

      const cleared = await owner
        .patch('/api/brandings')
        .send({ logo_upload_intent_id: null })
        .expect(200);
      expect(cleared.body.logo_url).toBeNull();
      expect(await activeKeys()).toEqual([attachedKey]);
      await storage.cleanupExpiredUploads();
      expect(await activeKeys()).toEqual([]);
      expect(await disk.exists(attachedKey)).toBe(false);
    } finally {
      await database.cleanup(fixture.id);
    }
  });

  it('returns a retry delay when the authenticated mutation limit is exceeded', async () => {
    const fixture = await database.seed();
    try {
      const owner = request
        .agent(application.app.getHttpServer())
        .set('Origin', TestSettings.WEB_ORIGIN)
        .set('X-Forwarded-For', '198.20.0.4');
      await signInWithOtp(owner, fixture.owner.email, application);
      const path = '/api/customers';
      for (let attempt = 0; attempt < 30; attempt++)
        await owner.post(path).send({}).expect(400);
      const limited = await owner.post(path).send({}).expect(429);
      expect(limited.headers['retry-after']).toMatch(/^\d+$/);
    } finally {
      await database.cleanup(fixture.id);
    }
  });
});
