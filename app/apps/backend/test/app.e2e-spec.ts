import { signInWithOtp } from './support/email-otp.js';
import { randomUUIDv7 } from 'node:crypto';
import request from 'supertest';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';
describe('Estimating workspace HTTP journeys', () => {
  let database: TestDatabase;
  let server: Awaited<ReturnType<typeof createTestApplication>>;
  let data: TestFixture;
  let owner: ReturnType<typeof request.agent>;
  let clientNumber = 0;
  const agent = () =>
    request
      .agent(server.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.18.0.' + ++clientNumber);
  beforeAll(async () => {
    database = await new TestDatabase().start();
    server = await createTestApplication(database);
    await server.app.init();
  }, 60000);
  beforeEach(async () => {
    data = await database.seed();
    owner = agent();
    await signInWithOtp(owner, data.owner.email, server);
  });
  afterEach(async () => {
    if (data) await database.cleanup(data.id);
  });
  afterAll(async () => {
    try {
      await server?.close();
    } finally {
      await database?.close();
    }
  });
  it('upserts customer details by normalized name and phone without overwriting omitted fields', async () => {
    const created = await owner
      .post('/api/customers')
      .send({
        name: '  Anna Müller  ',
        email: 'anna@example.test',
        phone: '+43 660 123456',
        address: 'Werkstraße 2',
        type: 'person',
      })
      .expect(201);
    expect(created.body.id).toMatch(/^[0-9a-f-]{14}7/);
    expect(created.body.name).toBe('Anna Müller');
    const updated = await owner
      .post('/api/customers')
      .send({
        name: 'anna müller',
        phone: '+43 (660) 123456',
        email: 'updated@example.test',
      })
      .expect(201);
    expect(updated.body).toMatchObject({
      id: created.body.id,
      version: created.body.version + 1,
      email: 'updated@example.test',
      address: 'Werkstraße 2',
    });
    const separate = await owner
      .post('/api/customers')
      .send({
        name: 'Anna Müller',
        phone: '+43 660 987654',
        email: 'updated@example.test',
      })
      .expect(201);
    const duplicate = await owner
      .patch('/api/customers/' + separate.body.id)
      .send({ version: separate.body.version, phone: '+43 660 123456' })
      .expect(409);
    expect(duplicate.body).toMatchObject({
      code: 'RESOURCE_CONFLICT',
      message: 'A customer with this name and phone already exists.',
    });
    const separateAfterConflict = await owner
      .get('/api/customers/' + separate.body.id)
      .expect(200);
    expect(separateAfterConflict.body).toMatchObject({
      phone: '+43 660 987654',
      version: separate.body.version,
    });
    const withoutEmail = await owner
      .post('/api/customers')
      .send({ name: 'Anna Müller' })
      .expect(201);
    await owner
      .post('/api/customers')
      .send({ name: 'ANNA MÜLLER', email: '' })
      .expect(201);
    const list = await owner.get('/api/customers').expect(200);
    expect(list.body.pagination.total_count).toBe(4);
    const outsider = agent();
    await signInWithOtp(outsider, data.outsider.email, server);
    await outsider.get('/api/customers/' + created.body.id).expect(404);
    await owner
      .post('/api/customers')
      .send({ name: '', email: 'not-an-email' })
      .expect(400);
    await owner
      .delete('/api/customers/' + withoutEmail.body.id)
      .send({ version: withoutEmail.body.version })
      .expect(200);
    await owner.get('/api/customers/' + withoutEmail.body.id).expect(404);
  });

  it('archives customers only when the entire selection is current', async () => {
    const { body: first } = await owner
      .post('/api/customers')
      .send({ name: 'First selected customer' })
      .expect(201);
    const { body: second } = await owner
      .post('/api/customers')
      .send({ name: 'Second selected customer' })
      .expect(201);
    const entries = [
      { id: first.id, version: first.version },
      { id: second.id, version: second.version },
    ];

    await owner
      .patch('/api/customers/bulk-archive')
      .send({
        entries: [entries[0], { ...entries[1], version: second.version + 1 }],
        archived: true,
      })
      .expect(409);
    for (const { id, version } of entries) {
      const { body } = await owner.get(`/api/customers/${id}`).expect(200);
      expect(body).toMatchObject({ archived: false, version });
    }

    await owner
      .patch('/api/customers/bulk-archive')
      .send({ entries, archived: true })
      .expect(200, { affectedCount: 2 });
    for (const { id, version } of entries) {
      const { body } = await owner.get(`/api/customers/${id}`).expect(200);
      expect(body).toMatchObject({ archived: true, version: version + 1 });
    }
    const { body: restored } = await owner
      .patch(`/api/customers/${first.id}/archive`)
      .send({ version: first.version + 1, archived: false })
      .expect(200);
    expect(restored).toMatchObject({
      id: first.id,
      archived: false,
      version: first.version + 2,
    });
  });

  it('preserves the entire customer selection when a project blocks deletion', async () => {
    const { body: unlinked } = await owner
      .post('/api/customers')
      .send({ name: 'Unlinked customer' })
      .expect(201);
    const { body: participant } = await owner
      .post('/api/customers')
      .send({ name: 'Project participant' })
      .expect(201);
    const { body: project } = await owner
      .post('/api/projects')
      .send({
        name: 'Customer deletion restriction',
        customerIds: [participant.id],
      })
      .expect(201);
    const entries = [
      { id: unlinked.id, version: unlinked.version },
      { id: participant.id, version: participant.version },
    ];

    await owner
      .delete(`/api/customers/${participant.id}`)
      .send({ version: participant.version })
      .expect(409);
    await owner
      .post('/api/customers/bulk-delete')
      .send({ entries })
      .expect(409);
    for (const { id, version } of entries) {
      const { body } = await owner.get(`/api/customers/${id}`).expect(200);
      expect(body).toMatchObject({ id, version });
    }

    await owner
      .delete(`/api/projects/${project.id}`)
      .send({ version: project.version })
      .expect(200);
    await owner
      .post('/api/customers/bulk-delete')
      .send({ entries })
      .expect(200, { affectedCount: 2 });
    for (const { id } of entries)
      await owner.get(`/api/customers/${id}`).expect(404);
  });

  it('hard-deletes a project while preserving its tenant-scoped audit history', async () => {
    const c = await owner
      .post('/api/customers')
      .send({ name: 'Project customer' })
      .expect(201);
    const created = await owner
      .post('/api/projects')
      .send({ name: 'Haus Müller', customerIds: [c.body.id], site: 'Leipzig' })
      .expect(201);
    await owner
      .delete('/api/projects/' + created.body.id)
      .send({ version: created.body.version })
      .expect(200);
    await owner.get('/api/projects/' + created.body.id).expect(404);
    const events = await owner
      .get('/api/projects/audit?projectId=' + created.body.id)
      .expect(200);
    expect(events.body.data.map((e: { action: string }) => e.action)).toContain(
      'project.deleted',
    );
    expect(
      events.body.data.find(
        (e: { action: string }) => e.action === 'project.deleted',
      ),
    ).toMatchObject({
      organizationId: data.organizationId,
      userId: data.owner.id,
      projectId: created.body.id,
    });
    const stats = await owner.get('/api/projects/statistics').expect(200);
    expect(stats.body.projectsDeleted).toBe(1);
    await owner.get('/api/customers/' + c.body.id).expect(200);
  });

  it('archives a project selection only when every selected version is current', async () => {
    const { body: first } = await owner
      .post('/api/projects')
      .send({ name: 'First selected project' })
      .expect(201);
    const { body: second } = await owner
      .post('/api/projects')
      .send({ name: 'Second selected project' })
      .expect(201);
    const entries = [
      { id: second.id, version: second.version },
      { id: first.id, version: first.version },
    ];
    await owner
      .patch('/api/projects/bulk-archive')
      .send({
        entries: [entries[0], { ...entries[1], version: first.version + 1 }],
        archived: true,
      })
      .expect(409);
    for (const { id, version } of entries) {
      const { body } = await owner.get(`/api/projects/${id}`).expect(200);
      expect(body).toMatchObject({ archived: false, version });
    }

    await owner
      .patch('/api/projects/bulk-archive')
      .send({ entries, archived: true })
      .expect(200, { affectedCount: 2 });
    for (const { id, version } of entries) {
      const { body } = await owner.get(`/api/projects/${id}`).expect(200);
      expect(body).toMatchObject({ archived: true, version: version + 1 });
      const audit = await owner
        .get(`/api/projects/audit?projectId=${id}`)
        .expect(200);
      expect(
        audit.body.data.filter(
          ({ action }: { action: string }) => action === 'project.archived',
        ),
      ).toHaveLength(1);
    }
  });

  it('rejects foreign project participants atomically and keeps existing links', async () => {
    const outsider = agent();
    await signInWithOtp(outsider, data.outsider.email, server);
    const foreign = await outsider
      .post('/api/customers')
      .send({ name: 'Foreign contact' })
      .expect(201);
    const local = await owner
      .post('/api/customers')
      .send({ name: 'Local contact' })
      .expect(201);
    const project = await owner
      .post('/api/projects')
      .send({ name: 'Tenant project', customerIds: [local.body.id] })
      .expect(201);
    await owner
      .patch(`/api/projects/${project.body.id}`)
      .send({
        version: project.body.version,
        name: 'Should roll back',
        customerIds: [local.body.id, foreign.body.id],
      })
      .expect(404);
    const unchanged = await owner
      .get(`/api/projects/${project.body.id}`)
      .expect(200);
    expect(unchanged.body).toMatchObject({
      name: 'Tenant project',
      version: project.body.version,
      customers: [{ id: local.body.id }],
    });
    await owner
      .post('/api/projects')
      .send({ name: 'Invalid project', customerIds: [foreign.body.id] })
      .expect(404);
    const listed = await owner.get('/api/projects').expect(200);
    expect(listed.body.pagination.total_count).toBe(1);
    expect(listed.body.data[0].customers).toMatchObject([
      { id: local.body.id },
    ]);
  });
  it('keeps the business document language and structured address behind current administrative membership', async () => {
    const initial = await owner.get('/api/organizations/profile').expect(200);
    expect(initial.body.preferredLanguage).toBe('de');
    const input = {
      version: initial.body.version,
      name: 'Elektro Müller GmbH',
      country: 'DE',
      address: 'Karlstraße 12',
      postalCode: '04109',
      city: 'Leipzig',
      email: 'buero@mueller.example',
      phone: '+49 341 555012',
      preferredLanguage: 'en',
      defaultVatRate: 19,
    };
    const updated = await owner
      .patch('/api/organizations/profile')
      .send(input)
      .expect(200);
    expect(updated.body).toMatchObject({
      ...input,
      version: initial.body.version + 1,
    });
    await owner.patch('/api/organizations/profile').send(input).expect(409);
    const member = agent();
    await signInWithOtp(member, data.member.email, server);
    await member.get('/api/organizations/profile').expect(200);
    await member
      .patch('/api/organizations/profile')
      .send({ ...input, version: updated.body.version })
      .expect(403);
    await owner
      .patch('/api/organizations/profile')
      .send({ ...input, version: updated.body.version, country: 'XX' })
      .expect(400);
  });
  it('updates general settings through the same revision as business settings', async () => {
    const initial = await owner.get('/api/organizations/profile').expect(200);
    await owner
      .patch('/api/organizations/profile')
      .set('Origin', 'https://untrusted.example')
      .send({ version: initial.body.version, name: 'Untrusted edit' })
      .expect(403);
    const updated = await owner
      .patch('/api/organizations/profile')
      .send({
        version: initial.body.version,
        slug: 'updated-workshop',
        name: 'Updated workshop',
        defaultVatRate: null,
      })
      .expect(200);
    expect(updated.body).toMatchObject({
      slug: 'updated-workshop',
      name: 'Updated workshop',
      defaultVatRate: 19,
      configuredVatRate: null,
      version: initial.body.version + 1,
    });
    await owner
      .patch('/api/organizations/profile')
      .send({
        version: initial.body.version,
        address: 'Outdated edit',
      })
      .expect(409);
    await owner
      .patch('/api/organizations/profile')
      .send({
        version: updated.body.version,
        slug: data.otherOrganizationId,
      })
      .expect(409);
    await owner
      .post('/api/auth/organization/update')
      .send({
        organizationId: data.organizationId,
        data: { name: 'Unversioned edit' },
      })
      .expect(400);
    const current = await owner.get('/api/organizations/profile').expect(200);
    expect(current.body).toMatchObject(updated.body);
  });
  it('rejects a settings save from the previous organization despite a matching version', async () => {
    await database.pool.query(
      'insert into member (id, organization_id, user_id, role, created_at) values ($1, $2, $3, $4, now())',
      [randomUUIDv7(), data.otherOrganizationId, data.owner.id, 'owner'],
    );
    const original = await owner.get('/api/organizations/profile').expect(200);
    await owner
      .post('/api/auth/organization/set-active')
      .send({ organizationId: data.otherOrganizationId })
      .expect(200);
    const switched = await owner.get('/api/organizations/profile').expect(200);
    expect(switched.body.version).toBe(original.body.version);
    await owner
      .patch('/api/organizations/profile')
      .send({
        profileId: original.body.id,
        version: original.body.version,
        name: 'Stale tab edit',
      })
      .expect(409);
    const current = await owner.get('/api/organizations/profile').expect(200);
    expect(current.body).toEqual(switched.body);
  });
  it('finds a project beyond the unfiltered first page through customer names and counts it once', async () => {
    const first = await owner
      .post('/api/customers')
      .send({ name: 'Directory needle one' })
      .expect(201);
    const second = await owner
      .post('/api/customers')
      .send({ name: 'Directory needle two' })
      .expect(201);
    const oldest = await owner
      .post('/api/projects')
      .send({
        name: 'Old site',
        customerIds: [first.body.id, second.body.id],
      })
      .expect(201);
    for (let index = 0; index < 11; index++) {
      await owner
        .post('/api/projects')
        .send({ name: `New site ${index}` })
        .expect(201);
    }
    const unfiltered = await owner.get('/api/projects').expect(200);
    expect(
      unfiltered.body.data.map(({ id }: { id: string }) => id),
    ).not.toContain(oldest.body.id);
    const found = await owner
      .get('/api/projects')
      .query({ search: 'Directory needle' })
      .expect(200);
    expect(found.body.pagination.total_count).toBe(1);
    expect(found.body.data.map(({ id }: { id: string }) => id)).toEqual([
      oldest.body.id,
    ]);
  });
  it('autosaves a standalone quote without inventing unknown prices and rejects stale overwrites', async () => {
    const created = await owner.post('/api/quotes').send({}).expect(201);
    expect(created.body).toMatchObject({
      language: 'de',
      projectId: null,
      recipient: null,
      complete: false,
      version: 1,
    });
    const withLine = await owner
      .post(`/api/quotes/${created.body.id}/lines`)
      .send({ version: 1 })
      .expect(201);
    const input = {
      version: withLine.body.version,
      title: 'Elektroinstallation Erdgeschoss',
      description: 'Steckdosen installieren',
      site: 'Leipzig',
      notes: 'Interne Kalkulation',
      language: 'de',
      reviewed: false,
      lines: [
        {
          ...withLine.body.lines[0],
          description: 'Steckdose montieren',
          specification: 'Unterputz',
          quantity: null,
          unit: 'Stk.',
          unitPrice: 0,
          vatRate: 19,
          confirmed: true,
          internalNotes: 'Privat',
        },
      ],
    };
    const unknown = await owner
      .patch(`/api/quotes/${created.body.id}`)
      .send(input)
      .expect(200);
    expect(unknown.body.lines[0].quantity).toBeNull();
    expect(unknown.body.complete).toBe(false);
    const saved = await owner
      .patch(`/api/quotes/${created.body.id}`)
      .send({
        ...input,
        version: unknown.body.version,
        reviewed: true,
        lines: [{ ...input.lines[0], quantity: 2, unitPrice: 75 }],
      })
      .expect(200);
    expect(saved.body).toMatchObject({
      complete: true,
      net: 150,
      tax: 28.5,
      gross: 178.5,
    });
    await owner.patch(`/api/quotes/${created.body.id}`).send(input).expect(409);
    const reopened = await owner
      .get(`/api/quotes/${created.body.id}`)
      .expect(200);
    expect(reopened.body.lines[0]).toMatchObject({
      quantity: 2,
      unitPrice: 75,
    });
    const stats = await owner.get('/api/projects/statistics').expect(200);
    expect(stats.body.quotesCreated).toBe(1);
  });
  it('commits one concurrent quote edit and rolls back an edit if its audit write fails', async () => {
    const { body: quote } = await owner
      .post('/api/quotes')
      .send({ title: 'Before editing' })
      .expect(201);
    const path = `/api/quotes/${quote.id}`;
    const responses = await Promise.all(
      ['One edit', 'Another edit'].map((title) =>
        owner.patch(path).send({ title, version: quote.version }),
      ),
    );
    expect(responses.map(({ status }) => status).sort((a, b) => a - b)).toEqual(
      [200, 409],
    );
    const winner = responses.find(({ status }) => status === 200)!.body;
    expect(winner.version).toBe(quote.version + 1);
    const auditCount = async () => {
      const { rows } = await database.pool.query<{ count: number }>(
        "select count(*)::int from project_audit where quote_id = $1 and action = 'quote.updated'",
        [quote.id],
      );
      return rows[0].count;
    };
    expect(await auditCount()).toBe(1);

    await database.pool.query(`
      create function reject_quote_edit_audit() returns trigger language plpgsql as $$
      begin
        if NEW.action = 'quote.updated' then raise exception 'Test audit failure'; end if;
        return NEW;
      end;
      $$;
      create trigger reject_quote_edit_audit before insert on project_audit
        for each row execute function reject_quote_edit_audit();
    `);
    try {
      await owner
        .patch(path)
        .send({ title: 'Should roll back', version: winner.version })
        .expect(500);
      expect((await owner.get(path).expect(200)).body).toMatchObject({
        title: winner.title,
        version: winner.version,
      });
      expect(await auditCount()).toBe(1);
    } finally {
      await database.pool.query(
        'drop trigger reject_quote_edit_audit on project_audit; drop function reject_quote_edit_audit()',
      );
    }
  });

  it('preserves partial edits and version-only saves for a project-linked quote', async () => {
    const { body: quote } = await owner
      .post('/api/quotes')
      .send({})
      .expect(201);
    const path = `/api/quotes/${quote.id}`;
    const { body: addressed } = await owner
      .patch(path)
      .send({
        version: quote.version,
        recipient: {
          name: 'Site office',
          email: '',
          phone: '',
          address: '',
          vatId: '',
        },
      })
      .expect(200);
    const { body: prepared } = await owner
      .post(`${path}/prepare`)
      .send({
        version: addressed.version,
        newProjectName: 'Linked autosave',
      })
      .expect(201);
    const lineId = randomUUIDv7();
    const position = {
      description: 'Install flooring',
      specification: '',
      quantity: 2,
      unit: 'm²',
      unitPrice: 75,
      vatRate: 19,
      confirmed: true,
      internalNotes: '',
    };
    await database.pool.query(
      'update quote set lines = $2::jsonb where id = $1',
      [
        quote.id,
        JSON.stringify([
          {
            ...position,
            id: lineId,
            previousQuantity: 3,
            basisPosition: { ...position, basisTitle: 'Original estimate' },
          },
        ]),
      ],
    );
    const { body: edited } = await owner
      .patch(path)
      .send({ version: prepared.version, title: 'Updated offer' })
      .expect(200);
    expect(edited).toMatchObject({
      title: 'Updated offer',
      status: 'prepared',
      recipient: { name: 'Site office' },
      lines: [{ id: lineId, previousQuantity: 3 }],
      basisPositions: [{ lineId, basisTitle: 'Original estimate' }],
    });
    const { body: saved } = await owner
      .patch(path)
      .send({ version: edited.version })
      .expect(200);
    expect(saved).toMatchObject({
      title: edited.title,
      version: edited.version + 1,
    });
    const audit = await database.pool.query<{ count: number }>(
      "select count(*)::int from project_audit where quote_id = $1 and action = 'quote.updated'",
      [quote.id],
    );
    expect(audit.rows[0].count).toBe(3);
    expect(
      (
        await owner
          .patch(path)
          .send({ version: saved.version, recipient: null })
          .expect(200)
      ).body.recipient,
    ).toBeNull();
    const outsider = agent();
    await signInWithOtp(outsider, data.outsider.email, server);
    await outsider
      .patch(path)
      .send({ version: saved.version, title: 'Foreign edit' })
      .expect(404);
    const projectPath = `/api/projects/${prepared.projectId}`;
    const { body: project } = await owner.get(projectPath).expect(200);
    await owner
      .patch(`${projectPath}/archive`)
      .send({ version: project.version, archived: true })
      .expect(200);
    await owner
      .patch(path)
      .send({ version: saved.version + 1, title: 'Archived edit' })
      .expect(409);
  });

  it('prepares with an independent recipient and cascades populated project deletion without losing creation statistics', async () => {
    const customer = await owner
      .post('/api/customers')
      .send({ name: 'Müller', email: 'kunde@example.test' })
      .expect(201);
    const project = await owner
      .post('/api/projects')
      .send({ name: 'Mehrfamilienhaus', customerIds: [customer.body.id] })
      .expect(201);
    const quote = await owner
      .post('/api/quotes')
      .send({ title: 'Elektro Erdgeschoss' })
      .expect(201);
    const preparedRecipient = await owner
      .patch(`/api/quotes/${quote.body.id}`)
      .send({
        version: quote.body.version,
        recipient: {
          name: customer.body.name,
          email: customer.body.email,
          address: customer.body.address,
          phone: customer.body.phone,
          vatId: customer.body.vatId,
        },
      })
      .expect(200);
    const prepared = await owner
      .post(`/api/quotes/${quote.body.id}/prepare`)
      .send({
        version: preparedRecipient.body.version,
        projectId: project.body.id,
      })
      .expect(201);
    expect(prepared.body).toMatchObject({
      title: 'Elektro Erdgeschoss',
      projectId: project.body.id,
      recipient: { name: 'Müller', email: 'kunde@example.test' },
    });
    await owner
      .delete(`/api/customers/${customer.body.id}`)
      .send({ version: customer.body.version })
      .expect(409);
    const current = await owner
      .get(`/api/projects/${project.body.id}`)
      .expect(200);
    expect(current.body.quoteCount).toBe(1);
    await owner
      .patch(`/api/projects/${project.body.id}`)
      .send({
        version: current.body.version,
        name: 'Umbenannt',
        customerIds: [],
      })
      .expect(200);
    await owner
      .patch(`/api/projects/${project.body.id}/archive`)
      .send({ version: current.body.version + 1, archived: true })
      .expect(200);
    await owner
      .post(`/api/quotes/${quote.body.id}/lines`)
      .send({ version: prepared.body.version })
      .expect(409);
    const readOnly = await owner
      .get(`/api/quotes/${quote.body.id}`)
      .expect(200);
    expect(readOnly.body.project).toMatchObject({
      id: project.body.id,
      name: 'Umbenannt',
      archived: true,
    });
    const currentProject = await owner
      .get(`/api/projects/${project.body.id}`)
      .expect(200);
    await owner
      .delete(`/api/projects/${project.body.id}`)
      .send({ version: currentProject.body.version })
      .expect(200);
    await owner.get(`/api/quotes/${quote.body.id}`).expect(404);
    await owner.get(`/api/customers/${customer.body.id}`).expect(200);
    const stats = await owner.get('/api/projects/statistics').expect(200);
    expect(stats.body).toMatchObject({
      quotesCreated: 1,
      quotesDeleted: 1,
      projectsDeleted: 1,
    });
  });
  it('moves and duplicates across projects while preserving the recipient', async () => {
    const a = await owner
      .post('/api/customers')
      .send({ name: 'Müller' })
      .expect(201);
    const b = await owner
      .post('/api/customers')
      .send({ name: 'Schmidt' })
      .expect(201);
    const source = await owner
      .post('/api/projects')
      .send({ name: 'Haus A', customerIds: [a.body.id] })
      .expect(201);
    const same = await owner
      .post('/api/projects')
      .send({ name: 'Haus B', customerIds: [a.body.id] })
      .expect(201);
    const other = await owner
      .post('/api/projects')
      .send({ name: 'Haus C', customerIds: [b.body.id] })
      .expect(201);
    const created = await owner
      .post('/api/quotes')
      .send({ title: 'Unabhängiger Angebotstitel' })
      .expect(201);
    const preparedRecipient = await owner
      .patch(`/api/quotes/${created.body.id}`)
      .send({
        version: created.body.version,
        recipient: {
          name: a.body.name,
          email: a.body.email,
          address: a.body.address,
          phone: a.body.phone,
          vatId: a.body.vatId,
        },
      })
      .expect(200);
    const prepared = await owner
      .post(`/api/quotes/${created.body.id}/prepare`)
      .send({
        version: preparedRecipient.body.version,
        projectId: source.body.id,
      })
      .expect(201);

    const moved = await owner
      .post(`/api/quotes/${created.body.id}/move`)
      .send({ version: prepared.body.version, projectId: same.body.id })
      .expect(201);
    expect(moved.body).toMatchObject({
      id: created.body.id,
      title: 'Unabhängiger Angebotstitel',
      projectId: same.body.id,
    });
    const copy = await owner
      .post(`/api/quotes/${created.body.id}/duplicate`)
      .send({ version: moved.body.version, projectId: other.body.id })
      .expect(201);
    expect(copy.body.id).not.toBe(created.body.id);
    expect(copy.body).toMatchObject({
      title: 'Unabhängiger Angebotstitel',
      projectId: other.body.id,
      activePublicationId: null,
      reviewed: false,
      recipient: { name: 'Müller' },
    });
    expect(
      (await owner.get('/api/projects/statistics').expect(200)).body
        .quotesCreated,
    ).toBe(2);
  });

  async function prepareQuote(
    projectId: string,
    title: string,
    customerId?: string,
  ) {
    const { body: draft } = await owner
      .post('/api/quotes')
      .send({ title })
      .expect(201);
    const { body: edited } = await owner
      .patch(`/api/quotes/${draft.id}/recipient`)
      .send({ version: draft.version, name: 'Site office' })
      .expect(200);
    const { body } = await owner
      .patch(`/api/quotes/${draft.id}/prepare`)
      .send({ version: edited.version, projectId, customerId })
      .expect(200);
    return body;
  }

  it('uses consistent locks for opposing moves and rejects a competing stale edit or move', async () => {
    const { body: first } = await owner
      .post('/api/projects')
      .send({ name: 'First site' })
      .expect(201);
    const { body: second } = await owner
      .post('/api/projects')
      .send({ name: 'Second site' })
      .expect(201);
    const outbound = await prepareQuote(first.id, 'Outbound offer');
    const inbound = await prepareQuote(second.id, 'Inbound offer');
    const path = `/api/quotes/${outbound.id}`;

    const [outboundMove, inboundMove] = await Promise.all([
      owner
        .post(`${path}/move`)
        .send({ version: outbound.version, projectId: second.id })
        .expect(201),
      owner
        .post(`/api/quotes/${inbound.id}/move`)
        .send({ version: inbound.version, projectId: first.id })
        .expect(201),
    ]);
    expect(outboundMove.body).toMatchObject({
      projectId: second.id,
      version: outbound.version + 1,
      recipient: outbound.recipient,
    });
    expect(inboundMove.body).toMatchObject({
      projectId: first.id,
      version: inbound.version + 1,
      recipient: inbound.recipient,
    });

    const { body: same } = await owner
      .patch(`${path}/project`)
      .send({ version: outboundMove.body.version, projectId: second.id })
      .expect(200);
    expect(same.version).toBe(outboundMove.body.version);
    const responses = await Promise.all([
      owner
        .post(`${path}/move`)
        .send({ version: same.version, projectId: first.id }),
      owner
        .patch(path)
        .send({ version: same.version, title: 'Revised outbound offer' }),
    ]);
    expect(responses.filter(({ status }) => status === 409)).toHaveLength(1);
    const winner = responses.find(
      ({ status }) => status === 200 || status === 201,
    );
    expect(winner?.body.version).toBe(same.version + 1);
    expect((await owner.get(path).expect(200)).body).toMatchObject({
      version: winner?.body.version,
      title: winner?.body.title,
      projectId: winner?.body.projectId,
    });
    const audit = await database.pool.query<{ count: number }>(
      "select count(*)::int from project_audit where quote_id = $1 and action = 'quote.moved'",
      [outbound.id],
    );
    expect(audit.rows[0].count).toBe(winner?.status === 201 ? 2 : 1);
  });

  it('rejects invalid destinations and rolls back a move when the audit insert fails', async () => {
    const { body: customer } = await owner
      .post('/api/customers')
      .send({ name: 'Site office' })
      .expect(201);
    const { body: source } = await owner
      .post('/api/projects')
      .send({ name: 'Source site', customerIds: [customer.id] })
      .expect(201);
    const { body: destination } = await owner
      .post('/api/projects')
      .send({ name: 'Destination site' })
      .expect(201);
    const { body: archived } = await owner
      .post('/api/projects')
      .send({ name: 'Archived site' })
      .expect(201);
    await owner
      .patch(`/api/projects/${archived.id}/archive`)
      .send({ version: archived.version, archived: true })
      .expect(200);
    const outsider = agent();
    await signInWithOtp(outsider, data.outsider.email, server);
    const { body: foreign } = await outsider
      .post('/api/projects')
      .send({ name: 'Foreign site' })
      .expect(201);
    const quote = await prepareQuote(source.id, 'Moving quote', customer.id);
    expect(quote.customerId).toBe(customer.id);
    const path = `/api/quotes/${quote.id}`;
    const move = (projectId: string) =>
      owner.post(`${path}/move`).send({ version: quote.version, projectId });
    await move(archived.id).expect(409);
    await move(foreign.id).expect(404);
    await move(randomUUIDv7()).expect(404);

    const workId = randomUUIDv7();
    await database.pool.query(
      "with event as (insert into work_outbox (id, kind, payload, leased_until) values ($1, 'test.move', '{}', now() + interval '1 hour') returning id) insert into estimating_work (outbox_id, project_id, quote_id) select id, $2, $3 from event",
      [workId, source.id, quote.id],
    );
    const sourcePath = `/api/projects/${source.id}`;
    const destinationPath = `/api/projects/${destination.id}`;
    const { body: originalSource } = await owner.get(sourcePath).expect(200);
    const { body: originalDestination } = await owner
      .get(destinationPath)
      .expect(200);
    const workProject = async () => {
      const { rows } = await database.pool.query<{ project_id: string }>(
        'select project_id from estimating_work where outbox_id = $1',
        [workId],
      );
      return rows[0].project_id;
    };
    await database.pool.query(`
      create function reject_quote_move_audit() returns trigger language plpgsql as $$
      begin
        if NEW.action = 'quote.moved' then raise exception 'Test move audit failure'; end if;
        return NEW;
      end;
      $$;
      create trigger reject_quote_move_audit before insert on project_audit
        for each row execute function reject_quote_move_audit();
    `);
    try {
      await move(destination.id).expect(500);
      expect((await owner.get(path).expect(200)).body).toMatchObject({
        projectId: source.id,
        version: quote.version,
      });
      expect((await owner.get(sourcePath).expect(200)).body.version).toBe(
        originalSource.version,
      );
      expect((await owner.get(destinationPath).expect(200)).body).toMatchObject(
        { version: originalDestination.version, customers: [] },
      );
      expect(await workProject()).toBe(source.id);
    } finally {
      await database.pool.query(
        'drop trigger reject_quote_move_audit on project_audit; drop function reject_quote_move_audit()',
      );
    }
    const { body: moved } = await move(destination.id).expect(201);
    expect(moved).toMatchObject({
      customerId: quote.customerId,
      recipient: quote.recipient,
      projectId: destination.id,
    });
    expect((await owner.get(sourcePath).expect(200)).body.version).toBe(
      originalSource.version + 1,
    );
    expect((await owner.get(destinationPath).expect(200)).body).toMatchObject({
      version: originalDestination.version + 1,
      customers: [expect.objectContaining({ id: customer.id })],
    });
    expect(await workProject()).toBe(destination.id);
    await owner
      .patch(`${destinationPath}/archive`)
      .send({ version: originalDestination.version + 1, archived: true })
      .expect(200);
    await owner
      .post(`${path}/move`)
      .send({ version: moved.version, projectId: source.id })
      .expect(409);
  });

  it('keeps saved recipient snapshots until a member explicitly copies current contact data', async () => {
    const contact = await owner
      .post('/api/customers')
      .send({
        name: 'Original customer',
        email: 'original@example.test',
        address: 'Old street 1',
      })
      .expect(201);
    const project = await owner
      .post('/api/projects')
      .send({ name: 'House', customerIds: [contact.body.id] })
      .expect(201);
    const quote = await owner
      .post('/api/quotes')
      .send({ title: 'Electrical work' })
      .expect(201);
    const preparedRecipient = await owner
      .patch(`/api/quotes/${quote.body.id}`)
      .send({
        version: quote.body.version,
        recipient: {
          name: contact.body.name,
          email: contact.body.email,
          address: contact.body.address,
          phone: contact.body.phone,
          vatId: contact.body.vatId,
        },
      })
      .expect(200);
    const prepared = await owner
      .post(`/api/quotes/${quote.body.id}/prepare`)
      .send({
        version: preparedRecipient.body.version,
        projectId: project.body.id,
      })
      .expect(201);
    await owner
      .patch(`/api/customers/${contact.body.id}`)
      .send({
        version: contact.body.version,
        name: 'Current customer',
        email: 'current@example.test',
        address: 'New street 2',
      })
      .expect(200);
    const pinned = await owner.get(`/api/quotes/${quote.body.id}`).expect(200);
    expect(pinned.body.recipient).toMatchObject({
      name: 'Original customer',
      address: 'Old street 1',
    });
    const adopted = await owner
      .patch(`/api/quotes/${quote.body.id}`)
      .send({
        version: prepared.body.version,
        recipient: {
          name: 'Current customer',
          email: 'current@example.test',
          address: 'New street 2',
          phone: '',
          vatId: '',
        },
      })
      .expect(200);
    expect(adopted.body).toMatchObject({
      reviewed: false,
      recipient: {
        name: 'Current customer',
        email: 'current@example.test',
        address: 'New street 2',
      },
    });
    const customized = await owner
      .patch(`/api/quotes/${quote.body.id}/recipient`)
      .send({
        version: adopted.body.version,
        name: 'Building management',
        email: '',
        phone: '',
        address: 'Delivery address',
        vatId: '',
      })
      .expect(200);
    expect(customized.body).toMatchObject({
      recipient: { name: 'Building management', address: 'Delivery address' },
    });
  });
  it('rejects cross-origin browser mutations with native CSRF protection', async () => {
    await owner
      .post('/api/customers')
      .set('Origin', 'https://untrusted.example')
      .send({ name: 'Forged contact' })
      .expect(403);
    await owner
      .post('/api/customers')
      .unset('Origin')
      .set('Sec-Fetch-Site', 'cross-site')
      .type('form')
      .send({ name: 'Forged form' })
      .expect(403);
    await owner
      .post('/api/customers')
      .set('Origin', 'https://untrusted.example')
      .set('Sec-Fetch-Site', 'same-site')
      .send({ name: 'Sibling contact' })
      .expect(403);
    const list = await owner.get('/api/customers').expect(200);
    expect(list.body.pagination.total_count).toBe(0);
    await owner
      .post('/api/customers')
      .set('Sec-Fetch-Site', 'cross-site')
      .send({ name: 'Trusted contact' })
      .expect(201);
    await owner
      .post('/api/customers')
      .unset('Origin')
      .set('Sec-Fetch-Site', 'same-origin')
      .send({ name: 'Same-origin contact' })
      .expect(201);
  });
  it('counts offer activity and stages across the active workspace', async () => {
    const now = new Date();
    const previousMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 15),
    );
    const oldMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 7, 15),
    );
    const archivedOffer = await owner
      .post('/api/quotes')
      .send({ title: 'Archived offer' })
      .expect(201);
    const preparedOffer = await owner
      .patch(`/api/quotes/${archivedOffer.body.id}/prepare`)
      .send({
        version: archivedOffer.body.version,
        newProjectName: 'Archived project',
        newCustomer: { name: 'Archive test customer' },
      })
      .expect(200);
    const project = await owner
      .get(`/api/projects/${preparedOffer.body.projectId}`)
      .expect(200);
    await owner
      .patch(`/api/projects/${project.body.id}/archive`)
      .send({ version: project.body.version, archived: true })
      .expect(200);

    await owner
      .post('/api/quotes')
      .send({ title: 'Current offer' })
      .expect(201);
    for (const [createdAt, status] of [
      [previousMonth, 'reviewed'],
      [oldMonth, 'prepared'],
    ] as const) {
      const { body } = await owner
        .post('/api/quotes')
        .send({ title: status })
        .expect(201);
      await database.pool.query(
        'update quote set created_at = $1, status = $2 where id = $3',
        [createdAt, status, body.id],
      );
    }

    const outsider = agent();
    await signInWithOtp(outsider, data.outsider.email, server);
    await outsider
      .post('/api/quotes')
      .send({ title: 'Other business' })
      .expect(201);
    const { body } = await owner.get('/api/quotes/dashboard').expect(200);
    expect(body.stages).toEqual([
      { status: 'draft', count: 1 },
      { status: 'reviewed', count: 1 },
      { status: 'prepared', count: 1 },
      { status: 'published', count: 0 },
    ]);
    expect(body.months).toHaveLength(6);
    expect(body.months.slice(-2)).toEqual([
      { month: previousMonth.toISOString().slice(0, 7), count: 1 },
      { month: now.toISOString().slice(0, 7), count: 1 },
    ]);
    expect(
      body.months
        .slice(0, -2)
        .every(({ count }: { count: number }) => count === 0),
    ).toBe(true);
  });

  it('filters offers by project archive state, stage and customer before paginating', async () => {
    const customer = await owner
      .post('/api/customers')
      .send({ name: 'Berlin management', email: 'berlin@example.test' })
      .expect(201);
    const draft = await owner
      .post('/api/quotes')
      .send({ title: 'Lighting standalone' })
      .expect(201);
    const quote = await owner
      .post('/api/quotes')
      .send({ title: 'Lighting project' })
      .expect(201);
    const preparedRecipient = await owner
      .patch(`/api/quotes/${quote.body.id}`)
      .send({
        version: quote.body.version,
        recipient: {
          name: customer.body.name,
          email: customer.body.email,
          address: customer.body.address,
          phone: customer.body.phone,
          vatId: customer.body.vatId,
        },
      })
      .expect(200);
    const prepared = await owner
      .post(`/api/quotes/${quote.body.id}/prepare`)
      .send({
        version: preparedRecipient.body.version,
        newProjectName: 'Berlin entrance',
      })
      .expect(201);
    const initialProject = await owner
      .get(`/api/projects/${prepared.body.projectId}`)
      .expect(200);
    await owner
      .patch(`/api/quotes/${quote.body.id}/prepare`)
      .send({
        version: prepared.body.version,
        projectId: initialProject.body.id,
        customerId: customer.body.id,
      })
      .expect(200);
    const linkedProject = await owner
      .get(`/api/projects/${initialProject.body.id}`)
      .expect(200);
    await owner
      .patch(`/api/projects/${linkedProject.body.id}/archive`)
      .send({ version: linkedProject.body.version, archived: true })
      .expect(200);
    const active = await owner.get('/api/quotes?status=active').expect(200);
    expect(active.body.data.map((row: { id: string }) => row.id)).toEqual([
      draft.body.id,
    ]);
    const archived = await owner.get('/api/quotes?status=archived').expect(200);
    expect(archived.body).toMatchObject({
      pagination: { total_count: 1 },
      data: [
        {
          id: quote.body.id,
          project: { archived: true, name: 'Berlin entrance' },
        },
      ],
    });
    const byStage = await owner
      .get('/api/quotes?status=all&stage=prepared')
      .expect(200);
    expect(byStage.body.data.map((row: { id: string }) => row.id)).toEqual([
      quote.body.id,
    ]);
    const byCustomer = await owner
      .get(`/api/quotes?status=all&customerId=${customer.body.id}`)
      .expect(200);
    expect(byCustomer.body.pagination.total_count).toBe(1);
    const projects = await owner
      .get(`/api/projects?status=all&customerId=${customer.body.id}`)
      .expect(200);
    expect(projects.body.data.map((row: { id: string }) => row.id)).toEqual([
      linkedProject.body.id,
    ]);
    await owner.get('/api/quotes?stage=invented').expect(400);
    const ids: string[] = [];
    for (let index = 1; index <= 11; index++) {
      const created = await owner
        .post('/api/quotes')
        .send({ title: `Paginated work ${index}` })
        .expect(201);
      ids.push(created.body.id);
    }
    ids.sort().reverse();
    const path = '/api/quotes?search=Paginated';
    const first = await owner.get(path).expect(200);
    const listIds = (data: { id: string }[]) => data.map(({ id }) => id);
    expect(listIds(first.body.data)).toEqual(ids.slice(0, 10));
    expect(first.body.pagination).toEqual({
      total_count: 11,
      page_size: 10,
      has_next_page: true,
      next_cursor: ids[9],
      previous_cursor: null,
    });

    await owner
      .post('/api/quotes')
      .send({ title: 'Paginated work inserted after the first page' })
      .expect(201);
    const second = await owner.get(`${path}&cursor=${ids[9]}`).expect(200);
    expect(listIds(second.body.data)).toEqual(ids.slice(10));
    expect(second.body.pagination).toEqual({
      total_count: 12,
      page_size: 1,
      has_next_page: false,
      next_cursor: null,
      previous_cursor: ids[10],
    });
    const previous = await owner
      .get(`${path}&before=${second.body.pagination.previous_cursor}`)
      .expect(200);
    expect(listIds(previous.body.data)).toEqual(ids.slice(0, 10));
    expect(previous.body.pagination).toMatchObject({
      total_count: 12,
      next_cursor: ids[9],
      previous_cursor: ids[0],
    });
    await owner.get(`${path}&cursor=invalid`).expect(400);
    await owner.get(`${path}&cursor=${ids[9]}&before=${ids[10]}`).expect(400);
    await owner.get(`${path}&limit=101`).expect(400);
  });
});
