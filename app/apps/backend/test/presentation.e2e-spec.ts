import { signInWithOtp } from './support/email-otp.js';
import { createHmac } from 'node:crypto';
import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';

describe('Branded customer presentation HTTP journey', () => {
  let database: TestDatabase;
  let application: Awaited<ReturnType<typeof createTestApplication>>;
  let fixture: TestFixture;
  let owner: ReturnType<typeof request.agent>;
  beforeAll(async () => {
    database = await new TestDatabase().start();
    application = await createTestApplication(database);
    await application.app.init();
  }, 60000);
  beforeEach(async () => {
    fixture = await database.seed();
    owner = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.20.8.1');
    await signInWithOtp(owner, fixture.owner.email, application);
  });
  afterEach(async () => {
    await application.flushJobs();
    await database.cleanup(fixture.id);
  });
  afterAll(async () => {
    await application?.close();
    await database?.close();
  });
  it('renders a real PDF from clean commercial fields and keeps unsaved branding previews isolated', async () => {
    const created = await owner
      .post('/api/quotes')
      .send({ title: 'Facade renovation' })
      .expect(201);
    const withLine = await owner
      .post(`/api/quotes/${created.body.id}/lines`)
      .send({ version: created.body.version })
      .expect(201);
    const quote = await owner
      .patch(`/api/quotes/${created.body.id}`)
      .send({
        version: withLine.body.version,
        title: 'Facade renovation',
        description: 'Private source recognition text',
        site: 'Berlin',
        notes: 'Private internal quote note',
        recipient: {
          name: 'Site office',
          email: fixture.customerEmail,
          address: 'Site Street 10, Berlin',
          phone: '',
          vatId: '',
        },
        language: 'en',
        reviewed: false,
        lines: [
          {
            ...withLine.body.lines[0],
            description: 'Install insulation',
            specification: '16 cm mineral wool',
            quantity: 24,
            unit: 'm²',
            unitPrice: 87.5,
            confirmed: true,
            internalNotes: 'Private line note',
          },
        ],
      })
      .expect(200);
    const branding = {
      document_layout: 'blueprint',
      primary_color: '#315c71',
      accent_color: '#edf3f5',
      text_color: '#263b46',
      company_details: 'Registry: Berlin 123',
      footer_text: 'Bank details',
      default_terms: 'Payment within 14 days.',
    };
    await owner.patch('/api/brandings').send(branding).expect(200);
    const presentation = await owner
      .get(`/api/quotes/${quote.body.id}/presentation`)
      .expect(200);
    expect(presentation.body).toMatchObject({
      title: 'Facade renovation',
      language: 'en',
      recipient: { name: 'Site office' },
      net: 2100,
      tax: 399,
      gross: 2499,
      branding: {
        layout: 'blueprint',
        primaryColor: '#315c71',
        terms: 'Payment within 14 days.',
      },
      lines: [{ quantity: 24, unitPrice: 87.5 }],
    });
    expect(JSON.stringify(presentation.body)).not.toContain('Private');
    expect(JSON.stringify(presentation.body)).not.toContain('internalNotes');
    const pdf = await owner
      .get(`/api/quotes/${quote.body.id}/document-preview`)
      .expect(200)
      .expect('Content-Type', /application\/pdf/);
    expect(Buffer.from(pdf.body).subarray(0, 5).toString()).toBe('%PDF-');
    expect(Buffer.from(pdf.body).length).toBeGreaterThan(10000);
    for (const document_layout of [
      'classic',
      'studio',
      'blueprint',
      'editorial',
    ]) {
      const preview = await owner
        .post('/api/brandings/document-preview')
        .send({
          ...branding,
          document_layout,
          primary_color: '#a14e32',
          quoteId: quote.body.id,
        })
        .expect(201)
        .expect('Content-Type', /application\/pdf/);
      expect(Buffer.from(preview.body).subarray(0, 5).toString()).toBe('%PDF-');
    }
    const unchanged = await owner.get('/api/brandings').expect(200);
    expect(unchanged.body.primary_color).toBe('#315c71');
    expect(unchanged.body.document_layout).toBe('blueprint');
    await owner
      .patch('/api/brandings')
      .send({ document_layout: 'invented' })
      .expect(400);
    await owner
      .post('/api/brandings/document-preview')
      .send({ ...branding, primary_color: 'red' })
      .expect(400);
    const foreign = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.20.8.2');
    await signInWithOtp(foreign, fixture.outsider.email, application);
    await foreign.get(`/api/quotes/${quote.body.id}/presentation`).expect(404);
    await foreign
      .post('/api/brandings/document-preview')
      .send({ ...branding, quoteId: quote.body.id })
      .expect(404);
    const { body: prepared } = await owner
      .post(`/api/quotes/${quote.body.id}/prepare`)
      .send({ version: quote.body.version, newProjectName: 'Renovation' })
      .expect(201);
    const profile = (await owner.get('/api/organizations/profile').expect(200))
      .body;
    await owner
      .patch('/api/organizations/profile')
      .send({
        version: profile.version ?? 1,
        name: 'Site Works',
        address: 'Work Street 2',
        postalCode: '10115',
        city: 'Berlin',
        country: 'DE',
      })
      .expect(200);
    const publicationsPath = `/api/quotes/${quote.body.id}/publications`;
    const issue = () =>
      owner
        .post(publicationsPath)
        .send({ version: prepared.version })
        .expect(201);
    const { body: publication } = await issue();
    expect((await issue()).body.id).toBe(publication.id);
    await foreign.get(publicationsPath).expect(404);
    const publicPath = `/api/public/offers/${publication.id}`;
    const anonymous = request
      .agent(application.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN);
    const credential = new URL(publication.url).hash.slice(1);
    const invalidCredential = createHmac('sha256', TestSettings.AUTH_SECRET)
      .update(`wrong-context:${publication.id}`)
      .digest('hex');
    expect(credential).not.toBe(invalidCredential);
    await anonymous
      .get(publicPath)
      .set('x-offer-credential', invalidCredential)
      .expect(404);
    await anonymous.get(publicPath).expect(404);
    const shared = await anonymous
      .get(publicPath)
      .set('x-offer-credential', credential)
      .expect(200);
    expect(shared.body.document).toMatchObject({
      title: 'Facade renovation',
      draft: false,
      gross: 2499,
      branding: { layout: 'blueprint' },
    });
    expect(JSON.stringify(shared.body)).not.toContain('Private');
    const publishedPdf = await anonymous
      .get(publicPath + '/pdf')
      .set('x-offer-credential', credential)
      .expect(200);
    expect(Buffer.from(publishedPdf.body).subarray(0, 5).toString()).toBe(
      '%PDF-',
    );
    await owner
      .patch('/api/brandings')
      .send({ document_layout: 'studio' })
      .expect(200);
    const frozen = await anonymous
      .get(publicPath)
      .set('x-offer-credential', credential)
      .expect(200);
    const frozenPdf = await anonymous
      .get(publicPath + '/pdf')
      .set('x-offer-credential', credential)
      .expect(200);
    expect(frozen.body.document.branding.layout).toBe('blueprint');
    expect(Buffer.from(frozenPdf.body)).toEqual(Buffer.from(publishedPdf.body));
    const accept = (reason: string) =>
      anonymous
        .post(publicPath + '/decision')
        .set('x-offer-credential', credential)
        .send({ name: 'Site Customer', outcome: 'accept', reason });
    const reason = 'Approved by facilities.\nPlease confirm the start date.';
    const { body: receipt } = await accept(reason).expect(201);
    expect(receipt.reason).toBe(reason);
    expect((await accept(reason).expect(201)).body.id).toBe(receipt.id);
    await accept('A different response').expect(409);
    await application.flushJobs();
    expect(
      application.emails.filter(
        (email) =>
          email.to === fixture.customerEmail &&
          email.subject.includes('Offer accepted'),
      ),
    ).toHaveLength(1);
    await owner
      .post(`${publicationsPath}/${publication.id}/revoke`)
      .send({ version: prepared.version + 1 })
      .expect(201);
    await anonymous
      .get(publicPath)
      .set('x-offer-credential', credential)
      .expect(410);
    const { body: current } = await owner
      .get(`/api/quotes/${quote.body.id}`)
      .expect(200);
    const { body: reissued } = await owner
      .post(publicationsPath)
      .send({ version: current.version })
      .expect(201);
    const declined = await anonymous
      .post(`/api/public/offers/${reissued.id}/decision`)
      .set('x-offer-credential', new URL(reissued.url).hash.slice(1))
      .send({
        name: 'Site Customer',
        outcome: 'decline',
        reason: 'Timing does not work.\nPlease try next month.',
      })
      .expect(201);
    expect(declined.body).toMatchObject({
      outcome: 'decline',
      reason: 'Timing does not work.\nPlease try next month.',
    });
    const projectPath = `/api/projects/${prepared.projectId}`;
    const { body: project } = await owner.get(projectPath).expect(200);
    await owner
      .patch(`${projectPath}/archive`)
      .send({ archived: true, version: project.version })
      .expect(200);
    const { body: archivedPresentation } = await owner
      .get(`/api/quotes/${quote.body.id}/presentation`)
      .expect(200);
    expect(archivedPresentation).toMatchObject({
      title: 'Facade renovation',
      recipient: { name: 'Site office' },
      gross: 2499,
    });
  });
});
