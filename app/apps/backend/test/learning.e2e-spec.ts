import { noticeQueue, replayRecent } from './support/notice-queue.js';
import { offlineLessons } from './support/offline-lessons.js';
import request from 'supertest';
import { randomUUIDv7 } from 'node:crypto';
import { pilotCatalog } from '../src/api/catalog/courses.hu.js';
import { signInWithOtp } from './support/email-otp.js';
import { TestDatabase } from './support/test-database.js';
import { createTestApplication } from './support/test-application.js';
import { TestSettings, type TestFixture } from './support/test.types.js';

describe('Private learning', () => {
  const database = new TestDatabase();
  let server: Awaited<ReturnType<typeof createTestApplication>>;
  let fixture: TestFixture;
  const [intro, engineering] = pilotCatalog.courses;
  const root = '/api/courses/';
  const path = root + intro.id;
  async function login(email: string, client: number) {
    const agent = request
      .agent(server.app.getHttpServer())
      .set('Origin', TestSettings.WEB_ORIGIN)
      .set('X-Forwarded-For', '198.23.3.' + client);
    await signInWithOtp(agent, email, server);
    return agent;
  }
  async function purchase(
    agent: Awaited<ReturnType<typeof login>>,
    course = intro,
  ) {
    await agent
      .post(root + 'orders/personal')
      .send({
        course: course.slug,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
      })
      .expect(204);
  }
  beforeAll(async () => {
    await database.start();
    server = await createTestApplication(database);
    await server.app.init();
  }, 60000);
  beforeEach(async () => {
    fixture = await database.seed();
  });
  afterEach(async () => {
    await server.flushJobs();
    await database.cleanup(fixture.id);
  });
  afterAll(async () => {
    await server?.close();
    await database.close();
  });
  it('serves signed private video and files only to the licensed viewer even after leaving the team', async () => {
    const manager = await login(fixture.owner.email, 6);
    const viewer = await login(fixture.member.email, 7);
    await purchase(manager, engineering);
    await manager
      .post(root + 'orders/team')
      .send({
        course: intro.slug,
        quantity: 1,
        teamId: fixture.organizationId,
        catalogVersion: pilotCatalog.version,
        requestId: randomUUIDv7(),
      })
      .expect(204);
    const [batch] = (await manager.get(root + 'batches').expect(200)).body;
    await viewer
      .post(root + 'claims/' + batch.link)
      .send({})
      .expect(200);
    const { blocks } = (await viewer.get(path + '/player').expect(200)).body;
    const url = (kind: string) =>
      blocks.find((block: { kind: string }) => block.kind === kind).url;
    const video = url('video');
    const file = url('download');
    await request(server.app.getHttpServer()).get(video).expect(401);
    await manager.get(video).expect(403);
    await viewer.get(video + 'x').expect(403);
    await viewer
      .get(video)
      .set('Range', 'bytes=0-31')
      .expect(206)
      .expect('Content-Length', '32')
      .expect('Content-Type', /video\/webm/);
    await manager
      .post('/api/auth/organization/remove-member')
      .send({
        organizationId: fixture.organizationId,
        memberIdOrEmail: fixture.member.email,
      })
      .expect(200);
    await viewer
      .get(file)
      .expect(200)
      .expect('Content-Disposition', /megbeszeles-munkalap.txt/);
    try {
      vi.setSystemTime(Date.now() + 3600_000);
      await viewer.get(file).expect(410);
    } finally {
      vi.useRealTimers();
    }
  });
  it('scores assessment attempts once, privately, at the exact final threshold', async () => {
    const reader = await login(fixture.newcomer.email, 18);
    const peer = await login(fixture.owner.email, 19);
    await purchase(reader);
    const player = (await reader.get(path + '/player').expect(200)).body;
    expect(player.assessments).toBeDefined();
    const final = player.assessments.find(
      (a: { kind: string }) => a.kind === 'final',
    );
    expect(final.threshold).toBe(80);
    expect(final.questions[0]).not.toHaveProperty('correct');
    const url = path + '/assessments/' + final.id;
    const source = intro.assessments.find((a) => a.id === final.id)!;
    const answers = source.questions.map((q) => q.correct);
    answers[0] = (answers[0] + 1) % source.questions[0].options.length;
    const input = {
      requestId: randomUUIDv7(),
      version: player.version,
      answers,
    };
    await peer.post(url).send(input).expect(403);
    await reader
      .post(url)
      .send({ ...input, score: 100 })
      .expect(400);
    await reader
      .post(url)
      .send({ ...input, answers: [] })
      .expect(400);
    await reader
      .post(url)
      .send({ ...input, version: 1 })
      .expect(409);
    const [one, two] = await Promise.all([
      reader.post(url).send(input).expect(201),
      reader.post(url).send(input).expect(201),
    ]);
    expect(one.body).toEqual(two.body);
    expect(one.body).toMatchObject({ passed: true, score: 80, answers });
    answers[1] = (answers[1] + 1) % source.questions[1].options.length;
    await reader.post(url).send(input).expect(409);
    expect(
      (
        await reader
          .post(url)
          .send({ ...input, requestId: randomUUIDv7() })
          .expect(201)
      ).body,
    ).toMatchObject({ passed: false, score: 60 });
    await purchase(peer);
    expect((await peer.get(url).expect(200)).body.data).toEqual([]);
    const history = (await reader.get(url).expect(200)).body;
    expect(history.pagination.total_count).toBe(2);
    expect(history.data[1]).toEqual(one.body);
    const diagnostic = player.assessments.find(
      (a: { kind: string }) => a.kind === 'diagnostic',
    );
    const result = await reader
      .post(path + '/assessments/' + diagnostic.id)
      .send({
        requestId: randomUUIDv7(),
        version: player.version,
        answers: diagnostic.questions.map(() => 0),
      })
      .expect(201);
    expect(result.body.passed).toBeNull();
  });
  it('grades private practice on the server and rejects a forged pass or another learner’s attempt', async () => {
    const reader = await login(fixture.member.email, 16);
    const peer = await login(fixture.owner.email, 17);
    const base = root + engineering.id;
    await purchase(reader, engineering);
    const blocks = (await reader.get(base + '/player').expect(200)).body.blocks;
    const exercise = blocks.find(
      (b: { kind: string }) => b.kind === 'exercise',
    );
    expect(exercise).toBeDefined();
    expect(exercise.practice).not.toHaveProperty('solution');
    expect(exercise.practice).not.toHaveProperty('tests');
    const url = base + '/practice/' + exercise.practice.id;
    await reader
      .post(url)
      .send({ version: pilotCatalog.version - 1, choice: 1 })
      .expect(409);
    await peer
      .post(url)
      .send({ version: pilotCatalog.version, choice: 1 })
      .expect(403);
    await purchase(peer, engineering);
    await reader
      .post(url)
      .send({ version: pilotCatalog.version, choice: 0, passed: true })
      .expect(400);
    await reader
      .post(url)
      .send({ version: pilotCatalog.version, choice: 9999 })
      .expect(400);
    await reader
      .post(url)
      .send({ version: pilotCatalog.version, choice: 'process.exit()' })
      .expect(400);
    const first = (
      await reader
        .post(url)
        .send({ version: pilotCatalog.version, choice: 0 })
        .expect(201)
    ).body;
    expect(first).toMatchObject({ passed: false, choice: 0 });
    expect(first.tests.some((t: { passed: boolean }) => !t.passed)).toBe(true);
    expect(first.solution).toContain('azonosító');
    expect(
      (
        await reader
          .post(url)
          .send({ version: pilotCatalog.version, choice: 1 })
          .expect(201)
      ).body.passed,
    ).toBe(true);
    await peer.get(url + '/' + first.id).expect(404);
    expect((await reader.get(url + '/' + first.id).expect(200)).body).toEqual(
      first,
    );
    expect(
      JSON.stringify((await peer.get(base + '/player').expect(200)).body),
    ).not.toContain(first.solution);
  });
  it('isolates private study entries by user and lesson even when both hold licenses', async () => {
    const reader = await login(fixture.member.email, 14);
    const manager = await login(fixture.owner.email, 15);
    const base = path + '/study/' + intro.lessons[0].id;
    const elsewhere = path + '/study/' + intro.lessons[1].id;
    const note = {
      kind: 'note',
      position: 1,
      text: '**Privát** <script>hi()</script>',
    };
    await reader.post(base).send(note).expect(403);
    await purchase(reader);
    await purchase(manager);
    await reader
      .post(base)
      .send({ ...note, learnerId: fixture.owner.id })
      .expect(400);
    await reader
      .post(base)
      .send({ ...note, position: 999999 })
      .expect(400);
    const saved = (await reader.post(base).send(note).expect(201)).body;
    const url = base + '/' + saved.id;
    await reader
      .post(base)
      .send({ ...note, kind: 'bookmark' })
      .expect(201);
    expect((await manager.get(base).expect(200)).body.data).toEqual([]);
    expect((await reader.get(elsewhere).expect(200)).body.data).toEqual([]);
    await manager.get(url).expect(404);
    await manager.put(url).send(note).expect(404);
    await manager.delete(url).expect(404);
    await reader
      .put(elsewhere + '/' + saved.id)
      .send(note)
      .expect(404);
    await manager
      .post('/api/auth/organization/remove-member')
      .send({
        organizationId: fixture.organizationId,
        memberIdOrEmail: fixture.member.email,
      })
      .expect(200);
    expect((await reader.get(url).expect(200)).body).toMatchObject(note);
    expect(
      (await reader.get(base + '?limit=1').expect(200)).body.pagination
        .total_count,
    ).toBe(2);
    await reader
      .put(url)
      .send({ ...note, text: 'másik' })
      .expect(200);
    await reader.delete(url).expect(204);
    await reader.get(url).expect(404);
  });
  it('authorizes narration and restores the chosen track, rate and offset for the same learner only', async () => {
    const reader = await login(fixture.newcomer.email, 12);
    const stranger = await login(fixture.outsider.email, 13);
    const audioCourse = root + engineering.id;
    await purchase(reader, engineering);
    const { body } = await reader.get(audioCourse + '/player').expect(200);
    const { recordings, sentences } = body;
    expect(recordings.length).toBeGreaterThanOrEqual(2);
    expect(recordings[0].times).not.toEqual(recordings[1].times);
    for (const track of recordings) {
      expect(track.times).toHaveLength(sentences.length + 1);
      await request(server.app.getHttpServer()).get(track.url).expect(401);
      await stranger.get(track.url).expect(403);
      await reader
        .get(track.url)
        .set('Range', 'bytes=8-255')
        .expect(206)
        .expect('Content-Type', /audio\/mpeg/);
    }
    const input = {
      lesson: body.id,
      voice: recordings[1].voice,
      rate: 1.5,
      offset: 2300,
    };
    await reader
      .put(audioCourse + '/playback')
      .send({ ...input, offset: 999999999 })
      .expect(400);
    await reader
      .put(audioCourse + '/playback')
      .send({ ...input, voice: 'unavailable' })
      .expect(400);
    await reader
      .put(audioCourse + '/playback')
      .send(input)
      .expect(200);
    await reader
      .put(audioCourse + '/progress')
      .send({ lesson: body.id, position: 0 })
      .expect(200);
    expect(
      (await reader.get(audioCourse + '/player').expect(200)).body.playback,
    ).toMatchObject(input);
    await purchase(stranger, engineering);
    expect(
      (await stranger.get(audioCourse + '/player').expect(200)).body.playback,
    ).toBeNull();
    expect(
      (
        await reader
          .get(audioCourse + '/player?lesson=' + engineering.lessons[1].id)
          .expect(200)
      ).body.recordings,
    ).toHaveLength(14);
  });
  it('resumes private reading positions per course and refuses another account identity', async () => {
    const reader = await login(fixture.newcomer.email, 1);
    const other = await login(fixture.owner.email, 2);
    await purchase(reader);
    await purchase(reader, engineering);
    const update = { lesson: intro.lessons[1].id, position: 1, complete: true };
    await other
      .put(path + '/progress')
      .send(update)
      .expect(403);
    await purchase(other);
    await reader
      .put(path + '/progress')
      .send({ ...update, position: 9999 })
      .expect(400);
    await reader
      .put(path + '/progress')
      .send({ ...update, lesson: engineering.lessons[0].id })
      .expect(404);
    await reader
      .put(path + '/progress')
      .send(update)
      .expect(200);
    await reader
      .put(path + '/progress')
      .send({ lesson: update.lesson, position: 2 })
      .expect(200);
    await other
      .put(path + '/progress')
      .send({ ...update, learnerId: fixture.newcomer.id })
      .expect(400);
    await other
      .get(path + '/player?learnerId=' + fixture.newcomer.id)
      .expect(400);
    expect((await other.get(path + '/player').expect(200)).body).toMatchObject({
      position: 0,
      id: intro.lessons[0].id,
    });
    expect((await reader.get(path + '/player').expect(200)).body).toMatchObject(
      { position: 2, id: update.lesson, completed: true },
    );
    expect(
      (await reader.get(root + engineering.id + '/player').expect(200)).body,
    ).toMatchObject({
      position: 0,
      id: engineering.lessons[0].id,
      completed: false,
    });
  });
  it('publishes the first twelve Foundations lessons with voice timings, glossary and quizzes', async () => {
    const reader = await login(fixture.member.email, 25);
    await purchase(reader);
    const lessons = intro.lessons.slice(0, 12);
    expect(lessons).toHaveLength(12);
    expect(new Set(lessons.map((l) => l.chapterId)).size).toBe(4);
    for (const l of lessons) {
      const player = (
        await reader.get(path + '/player?lesson=' + l.id).expect(200)
      ).body;
      expect(l.blocks.some((b) => b.terms?.length)).toBe(true);
      expect(
        intro.assessments.some(
          (a) => a.kind === 'quiz' && a.chapterId === l.chapterId,
        ),
      ).toBe(true);
      const recording = player.recordings[0];
      expect(recording.times).toHaveLength(player.sentences.length + 1);
      expect(recording.times[0]).toBe(0);
      expect(recording.times.at(-1)).toBeGreaterThan(10000);
      await reader.get(recording.url).set('Range', 'bytes=0-63').expect(206);
    }
  });
  it('publishes the narrated workflows section and requires its tool approval quiz', async () => {
    const reader = await login(fixture.member.email, 26);
    await purchase(reader);
    const lessons = intro.lessons.slice(12);
    expect(lessons.length).toBeGreaterThanOrEqual(10);
    expect(lessons.length).toBeLessThanOrEqual(13);
    const quiz = intro.assessments.find(
      (a) => a.kind === 'quiz' && a.chapterId === intro.chapters[5].id,
    );
    expect(quiz?.required).toBe(true);
    for (const l of lessons) {
      const player = (
        await reader.get(path + '/player?lesson=' + l.id).expect(200)
      ).body;
      expect(l.blocks.some((b) => b.terms?.length)).toBe(true);
      expect(intro.assessments.some((a) => a.chapterId === l.chapterId)).toBe(
        true,
      );
      const recording = player.recordings[0];
      expect(recording.times).toHaveLength(player.sentences.length + 1);
      expect(recording.times.at(-1)).toBeGreaterThan(10000);
      await reader.get(recording.url).set('Range', 'bytes=0-63').expect(206);
    }
  });
  it.each([
    [1, 20],
    [21, 39],
    [40, 61],
  ])(
    'mirrors private Engineering lessons %i to %i and their original voice tracks',
    async (start, end) => {
      const reader = await login(fixture.newcomer.email, 27 + start);
      await purchase(reader);
      const route = root + engineering.id + '/player';
      await reader.get(route).expect(403);
      await purchase(reader, engineering);
      const source = offlineLessons().slice(start - 1, end);
      const outline = (await reader.get(route).expect(200)).body.outline;
      expect(
        outline.slice(start - 1, end).map((s: { title: string }) => s.title),
      ).toEqual(source.map((l) => l.title));
      for (const lesson of source) {
        const id = outline[lesson.id - 1].id;
        expect(
          outline.filter((row: { id: string }) => row.id === id),
        ).toHaveLength(1);
        const { body } = await reader.get(route + '?lesson=' + id).expect(200);
        expect(body.sentences).toEqual(
          lesson.blocks.filter((b) => b[2]).flatMap((b) => b[1]),
        );
        expect(body.recordings).toHaveLength(14);
        expect(body.recordings[0].times).toEqual(lesson.fb);
        expect(
          body.blocks.some((b: { terms?: unknown[] }) => b.terms?.length),
        ).toBe(true);
        expect(
          body.blocks.some((b: { kind: string }) => b.kind === 'diagram'),
        ).toBe(true);
        await reader
          .get(body.recordings.at(-1).url)
          .set('Range', 'bytes=0-63')
          .expect(206);
      }
    },
    60000,
  );
  it('accepts frequent reading autosaves during chapter navigation', async () => {
    const reader = await login(fixture.newcomer.email, 95);
    await purchase(reader, engineering);
    for (const lesson of engineering.lessons.slice(0, 32)) {
      await reader
        .put(root + engineering.id + '/progress')
        .send({ lesson: lesson.id, position: 0, complete: false })
        .expect(200);
    }
  });
  it('exposes the original illustrated migration steps to a licensed engineer', async () => {
    const learner = await login(fixture.member.email, 28);
    await purchase(learner, engineering);
    const { body } = await learner
      .get(
        root + engineering.id + '/player?lesson=' + engineering.lessons[5].id,
      )
      .expect(200);
    const diagram = body.blocks.find(
      (block: { kind: string }) => block.kind === 'diagram',
    );
    expect(diagram.frames[0].screen).toContain('schema.ts');
    expect(diagram.frames.at(-1).explanation).toContain('visszaolvasható');
    expect(
      body.assessments.find((a: { kind: string }) => a.kind === 'diagnostic')
        .questions,
    ).toHaveLength(20);
  });
  it('only serves private demonstration text to the correctly licensed learner', async () => {
    const reader = await login(fixture.member.email, 24);
    await purchase(reader, engineering);
    await reader.get(path + '/player').expect(403);
    await purchase(reader);
    const blocks = (await reader.get(path + '/player').expect(200)).body.blocks;
    const summary = await request(server.app.getHttpServer())
      .get('/api/courses')
      .expect(200);
    for (const kind of ['tokens', 'context', 'approval']) {
      const demo = blocks.find(
        (block: { kind: string }) => block.kind === kind,
      );
      expect(demo).toBeDefined();
      expect(summary.text).not.toContain(demo.text);
    }
  });
  it('avoids issuing an unnamed public certificate for an OTP account without a profile name', async () => {
    await database.pool.query('update "user" set name=$2 where id=$1', [
      fixture.newcomer.id,
      '',
    ]);
    const reader = await login(fixture.newcomer.email, 22);
    await purchase(reader);
    const data = { lesson: intro.lessons[0].id, position: 0 };
    await reader
      .put(path + '/progress')
      .send(data)
      .expect(200);
    await reader
      .put(path + '/progress')
      .send({ ...data, complete: true })
      .expect(200);
    for (const test of intro.assessments.filter(
      (a) => a.kind !== 'diagnostic',
    )) {
      await reader
        .post(path + '/assessments/' + test.id)
        .send({
          version: pilotCatalog.version,
          answers: test.questions.map((q) => q.correct),
          requestId: randomUUIDv7(),
        })
        .expect(201);
    }
    const { completion } = (await reader.get(path + '/progress').expect(200))
      .body;
    const url = root + 'certificates/' + completion.id;
    await request(server.app.getHttpServer()).get(url).expect(404);
    await reader.get(url + '/pdf').expect(404);
    const subjects = async () =>
      (await reader.get(root + 'notices').expect(200)).body.data.map(
        (n: { subject: string }) => n.subject,
      );
    expect(await subjects()).toContain('Kurzus teljesítve');
    expect(await subjects()).not.toContain('Elkészült a tanúsítványod');
    await database.pool.query('update "user" set name=$2 where id=$1', [
      fixture.newcomer.id,
      'Neves Éva',
    ]);
    const updated = await login(fixture.newcomer.email, 23);
    expect(
      (await updated.get(root + 'certificates').expect(200)).body.data[0].name,
    ).toBe('Neves Éva');
    expect(await subjects()).toContain('Elkészült a tanúsítványod');
    expect(
      (await request(server.app.getHttpServer()).get(url).expect(200)).body
        .name,
    ).toBe('Neves Éva');
  });
  it('awards one dated completion only after all trusted requirements pass, even under a race', async () => {
    const reader = await login(fixture.newcomer.email, 20);
    await purchase(reader);
    const status = async () =>
      (await reader.get(path + '/progress').expect(200)).body;
    expect((await status()).requirements).toBeDefined();
    await reader
      .put(path + '/progress')
      .send({
        lesson: intro.lessons[0].id,
        position: 0,
        complete: true,
        completion: true,
      })
      .expect(400);
    const take = async (kind: string, index = 0) => {
      const test = intro.assessments.filter(
        (a) => a.kind === kind && (kind === 'final' || a.required),
      )[index];
      return reader
        .post(path + '/assessments/' + test.id)
        .send({
          version: pilotCatalog.version,
          answers: test.questions.map((q) => q.correct),
          requestId: randomUUIDv7(),
        })
        .expect(201);
    };
    await take('final');
    await take('quiz');
    await take('quiz', 1);
    expect((await status()).completion).toBeNull();
    const complete = () =>
      reader
        .put(path + '/progress')
        .send({ lesson: intro.lessons[0].id, position: 0, complete: true })
        .expect(200);
    await database.pool.query(
      "ALTER TABLE course_notice ADD CONSTRAINT stop_issuance CHECK (outcome NOT LIKE 'certificate:%') NOT VALID",
    );
    try {
      await Promise.all([complete(), complete(), complete()]);
    } finally {
      await database.pool.query(
        'ALTER TABLE course_notice DROP CONSTRAINT stop_issuance',
      );
    }
    const inbox = async () =>
      (await reader.get(root + 'notices').expect(200)).body.data as {
        subject: string;
        href: string;
      }[];
    expect((await inbox()).map((n) => n.subject)).not.toContain(
      'Elkészült a tanúsítványod',
    );
    expect((await inbox()).map((n) => n.subject)).toContain(
      'Kurzus teljesítve',
    );
    const { completion } = await status();
    expect(completion.version).toBe(pilotCatalog.version);
    await request(server.app.getHttpServer())
      .get(root + 'certificates/' + completion.id)
      .expect(404);
    const credentials = root + 'certificates';
    const list = await reader.get(credentials).expect(200);
    expect(list.body.data.map((c: { id: string }) => c.id)).toEqual([
      completion.id,
    ]);
    const url = credentials + '/' + completion.id;
    const visitor = request(server.app.getHttpServer());
    const verify = (await visitor.get(url).expect(200)).body;
    expect(verify).toEqual({
      name: 'Test Estimator',
      course: intro.title,
      date: completion.completedAt.slice(0, 10),
      valid: true,
    });
    await visitor.get(credentials + '/' + randomUUIDv7()).expect(404);
    await visitor.get(url + '/pdf').expect(401);
    const other = await login(fixture.owner.email, 21);
    await other.get(url + '/pdf').expect(404);
    await reader
      .get(url + '/pdf')
      .expect(200)
      .expect('Content-Type', /application\/pdf/);
    await database.pool.query('update "user" set name=$2 where id=$1', [
      fixture.newcomer.id,
      'Changed',
    ]);
    expect((await visitor.get(url).expect(200)).body).toEqual(verify);
    expect(Date.parse(completion.completedAt)).toBeGreaterThan(0);
    await take('final');
    expect((await status()).completion).toEqual(completion);
    await server.flushJobs();
    const transport = noticeQueue(database);
    try {
      await replayRecent(transport);
    } finally {
      await transport.close();
    }
    for (const [subject, kind] of [
      ['Kurzus teljesítve', 'completion'],
      ['Elkészült a tanúsítványod', 'certificate'],
    ]) {
      const href = '/library?' + kind + '=' + completion.id + '#certificates';
      expect(
        (await inbox()).filter((n) => n.subject === subject),
      ).toMatchObject([{ href }]);
      expect(
        server.emails.filter(
          (m) => m.to === fixture.newcomer.email && m.text.includes(href),
        ),
      ).toHaveLength(1);
    }
    expect(
      (
        await other
          .get(credentials + '?credential=' + completion.id)
          .expect(200)
      ).body.data,
    ).toEqual([]);
    expect(
      (
        await database.pool.query(
          'select id from course_completion where learner_id=$1',
          [fixture.newcomer.id],
        )
      ).rows,
    ).toHaveLength(1);
  });
  it('requires original Engineering milestones before issuing credentials', async () => {
    const reader = await login(fixture.owner.email, 183);
    await purchase(reader, engineering);
    const base = root + engineering.id;
    const status = async () =>
      (await reader.get(base + '/progress').expect(200)).body;
    const { requirements } = await status();
    const required = (id: string) =>
      requirements.some((item: { id: string }) => item.id === id);
    expect(required(engineering.lessons[0].id)).toBe(false);
    for (const n of [29, 31, 32, 41, 43, 47, 52]) {
      const sequence = engineering.lessons[n - 1].blocks.find(
        (b) => b.practice?.tests[0].label === 'A lépések sorrendje',
      )!;
      expect(required(sequence.practice!.id)).toBe(true);
    }
    expect(
      engineering.lessons[50].blocks.some(
        (b) => b.practice?.required && b.text.includes('specifikáció'),
      ),
    ).toBe(true);
    const quiz = engineering.assessments.filter((a) => a.kind === 'quiz')[3];
    expect(required(quiz.id)).toBe(true);
    const submit = (answers: number[]) =>
      reader
        .post(base + '/assessments/' + quiz.id)
        .send({
          requestId: randomUUIDv7(),
          version: pilotCatalog.version,
          answers,
        })
        .expect(201);
    await submit(quiz.questions.map((q) => (q.correct + 1) % q.options.length));
    const passed = async () =>
      (await status()).requirements.find(
        (r: { id: string }) => r.id === quiz.id,
      ).satisfied;
    expect(await passed()).toBe(false);
    for (const parity of [0, 1])
      await submit(
        quiz.questions.map((q, i) =>
          i % 2 === parity ? q.correct : (q.correct + 1) % q.options.length,
        ),
      );
    expect(await passed()).toBe(true);
  });
  it('keeps progress through lesson renames and reordering and flags later additions', async () => {
    const reader = await login(fixture.owner.email, 3);
    await purchase(reader);
    const lesson = intro.lessons[0].id;
    await reader
      .put(path + '/progress')
      .send({ lesson, position: 1, complete: true })
      .expect(200);
    for (const test of intro.assessments.filter(
      (a) => a.kind !== 'diagnostic',
    )) {
      await reader
        .post(path + '/assessments/' + test.id)
        .send({
          version: pilotCatalog.version,
          answers: test.questions.map((q) => q.correct),
          requestId: randomUUIDv7(),
        })
        .expect(201);
    }
    const original = (await reader.get(path + '/progress').expect(200)).body
      .completion;
    expect(original).toBeTruthy();
    const certificate = root + 'certificates/' + original.id;
    const issued = (await reader.get(certificate).expect(200)).body;

    const revision = structuredClone(pilotCatalog);
    revision.version++;
    const course = revision.courses[0];
    course.lessons[0].title = 'Átdolgozott lecke';
    delete course.lessons[0].narration;
    course.lessons.reverse();
    const added = {
      ...course.lessons[0],
      id: randomUUIDv7(),
      title: 'Új lecke',
    };
    course.lessons.push(added);
    await purchase(reader, engineering);
    expect(await server.importCatalog(revision)).toBe(true);
    expect(
      (await reader.get(root + engineering.id + '/player')).body.version,
    ).toBe(pilotCatalog.version);
    await reader.get(certificate).expect(200, issued);
    await reader
      .get(certificate + '/pdf')
      .expect(200)
      .expect('Content-Type', /application\/pdf/);
    expect(
      (await reader.get(path + '/progress').expect(200)).body.completion,
    ).toEqual(original);
    const { body } = await reader.get(path + '/player').expect(200);
    expect(body).toMatchObject({
      id: lesson,
      title: 'Átdolgozott lecke',
      recordings: [],
      completed: true,
      position: 1,
    });
    await server.flushJobs();
    const client = await database.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('DELETE FROM organization WHERE id=$1', [
        fixture.organizationId,
      ]);
      const count = async () =>
        (
          await client.query(
            'SELECT lesson_id FROM lesson_progress WHERE learner_id=$1',
            [fixture.owner.id],
          )
        ).rowCount;
      expect(await count()).toBe(1);
      await client.query('DELETE FROM "user" WHERE id=$1', [fixture.owner.id]);
      expect(await count()).toBe(0);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
    expect(
      body.outline.filter((row: { added: boolean }) => row.added),
    ).toMatchObject([{ id: added.id }]);
  });
});
