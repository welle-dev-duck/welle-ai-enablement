import { expect, test } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import {
  availableParallelism,
  cpus,
  platform,
  release,
  totalmem,
} from "node:os";
import { createHistogram, performance } from "node:perf_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { readCapacityProfile } from "./profile";

const web = "http://127.0.0.1:4301";
const backend = "http://127.0.0.1:4300";
const control = `${backend}/__e2e`;
const controlHeaders = {
  authorization: `Bearer ${process.env.E2E_CONTROL_TOKEN}`,
};
const profile = readCapacityProfile();

interface Fixture {
  id: string;
  owner: { id: string; email: string };
  quoteIds: string[];
}

interface Actor extends Fixture {
  cookie: string;
}

interface Sample {
  outbox: { queues: { pending: number; failed_handlers: number }[] };
  redisPingMs: number | null;
}

async function sampleDependencies() {
  const response = await fetch(`${control}/capacity`, {
    headers: controlHeaders,
    signal: AbortSignal.timeout(profile.timeoutMs),
  });
  return (await (await assertStatus(response, 200)).json()) as Sample;
}

function pendingJobs(sample: Sample) {
  return sample.outbox.queues.reduce((sum, queue) => sum + queue.pending, 0);
}

async function observeDrain() {
  const start = performance.now();
  const budgetMs = profile.thresholds.maxRecoverySeconds * 1000;
  let previousWasDrained = false;
  let secondsToDrain: number | null = null;
  const samples: Array<Sample & { seconds: number }> = [];
  while (performance.now() - start < budgetMs) {
    const sample = await sampleDependencies().catch(() => undefined);
    const seconds = (performance.now() - start) / 1000;
    if (sample) samples.push({ ...sample, seconds });
    const drained =
      sample && sample.redisPingMs !== null && pendingJobs(sample) === 0;
    if (drained && previousWasDrained) return { secondsToDrain, samples };
    previousWasDrained = Boolean(drained);
    secondsToDrain = drained ? seconds : null;
    await delay(250);
  }
  return { secondsToDrain: null, samples };
}

function send(
  root: string,
  path: string,
  method: string,
  data?: object,
  headers?: HeadersInit,
) {
  return fetch(root + path, {
    method,
    headers: {
      ...headers,
      Origin: web,
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    ...(data ? { body: JSON.stringify(data) } : {}),
    redirect: "error",
    signal: AbortSignal.timeout(profile.timeoutMs),
  });
}

async function assertStatus(response: Response, expected: number) {
  if (response.status !== expected) {
    await response.body?.cancel();
    throw new Error(`HTTP ${response.status} (expected ${expected})`);
  }
  return response;
}

async function activate(fixture: Fixture, index: number): Promise<Actor> {
  // Give each test client its own forwarding identity for OTP setup. Measured
  // traffic always crosses the actual Next.js rewrite with no injected headers.
  const ip = `198.${18 + (Math.floor(index / 65025) % 2)}.${Math.floor(index / 255) % 255}.${index % 255}`;
  const headers = { "X-Forwarded-For": ip };
  const email = fixture.owner.email;
  const sent = await send(
    backend,
    "/api/auth/email-otp/send-verification-otp",
    "POST",
    { email, type: "sign-in" },
    headers,
  );
  await (await assertStatus(sent, 200)).text();
  let otp = "";
  await expect
    .poll(
      async () => {
        const response = await fetch(
          `${control}/mail?to=${encodeURIComponent(email)}`,
          {
            headers: controlHeaders,
            signal: AbortSignal.timeout(profile.timeoutMs),
          },
        );
        otp =
          (await response.json()).at(-1)?.text.match(/\b\d{6}\b/)?.[0] ?? "";
        return otp.length;
      },
      { timeout: 15_000 },
    )
    .toBe(6);
  const signedIn = await send(
    backend,
    "/api/auth/sign-in/email-otp",
    "POST",
    { email, otp },
    headers,
  );
  await (await assertStatus(signedIn, 200)).text();
  const cookie = signedIn.headers
    .getSetCookie()
    .map((value) => value.split(";", 1)[0])
    .join("; ");
  return { ...fixture, cookie };
}

function operationStats() {
  const latency = createHistogram();
  const statuses: Record<string, number> = {};
  let errors = 0;
  return {
    record(elapsedMs: number, status: number, ok: boolean) {
      latency.record(Math.max(1, Math.round(elapsedMs * 1000)));
      const code = status || "network";
      statuses[code] = (statuses[code] ?? 0) + 1;
      if (!ok) errors++;
    },
    report() {
      return {
        count: latency.count,
        errors,
        statuses,
        p50Ms: latency.count ? latency.percentile(50) / 1000 : null,
        p95Ms: latency.count ? latency.percentile(95) / 1000 : null,
        p99Ms: latency.count ? latency.percentile(99) / 1000 : null,
      };
    },
  };
}

async function runStage(name: keyof typeof profile.stages, actors: Actor[]) {
  const stage = profile.stages[name];
  const ops = new Map<string, ReturnType<typeof operationStats>>();
  const stageLatency = operationStats();
  const samples: Array<Sample & { seconds: number }> = [];
  const inflight = new Set<Promise<void>>();
  let sampling = true;
  let sampleFailures = 0;
  let dropped = 0;
  let peakInFlight = 0;
  let completedArrivals = 0;
  let startedArrivals = 0;
  const started = performance.now();
  const interval = 1000 / stage.arrivalsPerSecond;
  const arrivals = stage.seconds * stage.arrivalsPerSecond;
  const end = started + stage.seconds * 1000;

  async function measure(
    name: string,
    actor: Actor,
    path: string,
    expected = 200,
    method = "GET",
    data?: object,
    consume = (response: Response) =>
      response.text().then(() => undefined as unknown),
  ) {
    let metric = ops.get(name);
    if (!metric) {
      metric = operationStats();
      ops.set(name, metric);
    }
    const requestStarted = performance.now();
    let status = 0;
    let ok = false;
    try {
      const response = await send(web, path, method, data, {
        Cookie: actor.cookie,
      });
      status = response.status;
      await assertStatus(response, expected);
      const result = await consume(response);
      ok = true;
      return result;
    } finally {
      const elapsed = performance.now() - requestStarted;
      metric.record(elapsed, status, ok);
      if (name !== "pdf") stageLatency.record(elapsed, status, ok);
    }
  }

  function work(index: number) {
    const actor = actors[index % actors.length];
    const quoteId =
      actor.quoteIds[Math.floor(index / actors.length) % actor.quoteIds.length];
    switch (profile.mix[index % profile.mix.length]) {
      case "list":
        return measure("list", actor, "/api/quotes");
      case "quote":
        return measure("quote", actor, `/api/quotes/${quoteId}`);
      case "directory":
        return measure("directory", actor, "/api/projects");
      case "session":
        return measure(
          "session",
          actor,
          "/api/auth/get-session",
          200,
          "GET",
          undefined,
          async (response) => {
            if ((await response.json()).user?.id !== actor.owner.id)
              throw new Error("Wrong or missing session");
          },
        );
      case "write":
        return writeQuote(actor);
    }
  }

  async function writeQuote(actor: Actor) {
    const created = (await measure(
      "create",
      actor,
      "/api/quotes",
      201,
      "POST",
      { title: "Capacity edit" },
      (response) => response.json(),
    )) as { id: string; version: number };
    const path = `/api/quotes/${created.id}`;
    const updated = (await measure(
      "edit",
      actor,
      path,
      200,
      "PATCH",
      { version: created.version, title: "Capacity edit saved" },
      (response) => response.json(),
    )) as { version: number };
    await measure("delete", actor, path, 200, "DELETE", {
      version: updated.version,
    });
  }

  const sampler = (async () => {
    do {
      try {
        const sample = await sampleDependencies();
        samples.push({
          seconds: (performance.now() - started) / 1000,
          ...sample,
        });
        if (sample.redisPingMs === null) sampleFailures++;
      } catch {
        sampleFailures++;
      }
      if (sampling) await delay(500);
    } while (sampling);
  })();
  const pdfs = Array.from({ length: stage.pdfs }, async (_, lane) => {
    let index = lane;
    while (performance.now() < end) {
      const actor = actors[index % actors.length];
      const id =
        actor.quoteIds[
          Math.floor(index / actors.length) % actor.quoteIds.length
        ];
      await measure(
        "pdf",
        actor,
        `/api/quotes/${id}/document-preview`,
        200,
        "GET",
        undefined,
        async (response) => {
          const body = Buffer.from(await response.arrayBuffer());
          if (body.subarray(0, 5).toString() !== "%PDF-")
            throw new Error("Incomplete PDF response");
        },
      ).catch(() => undefined);
      index += stage.pdfs;
      await delay(250);
    }
  });
  for (let index = 0; index < arrivals; index++) {
    const due = started + index * interval;
    const remaining = due - performance.now();
    if (remaining > 0) await delay(remaining);
    if (
      inflight.size >= profile.maxInFlight ||
      performance.now() >= due + interval
    ) {
      dropped++;
      continue;
    }
    startedArrivals++;
    const pending = work(index)
      .then(
        () => {
          completedArrivals++;
        },
        () => undefined,
      )
      .finally(() => inflight.delete(pending));
    inflight.add(pending);
    peakInFlight = Math.max(peakInFlight, inflight.size);
  }
  if (performance.now() < end) await delay(end - performance.now());
  await Promise.all([...inflight, ...pdfs]);
  const durationSeconds = (performance.now() - started) / 1000;
  sampling = false;
  await sampler;
  return {
    stage: name,
    requestedArrivals: arrivals,
    startedArrivals,
    completedArrivals,
    dropped,
    peakInFlight,
    durationSeconds,
    achievedArrivalsPerSecond: completedArrivals / durationSeconds,
    request: stageLatency.report(),
    operations: Object.fromEntries(
      [...ops].map(([operation, stats]) => [operation, stats.report()]),
    ),
    sampleFailures,
    samples,
  };
}

test("measure the Welle workload through Next.js and Nest", async ({}, info) => {
  const fixtures: Fixture[] = [];
  const actors: Actor[] = [];
  const startup = performance.now();
  const buildAndBootSeconds = process.env.E2E_CAPACITY_STARTED_AT
    ? (Date.now() - Number(process.env.E2E_CAPACITY_STARTED_AT)) / 1000
    : null;
  try {
    for (let index = 0; index < profile.tenants; index++) {
      const seeded = await fetch(`${control}/fixtures`, {
        method: "POST",
        headers: controlHeaders,
        signal: AbortSignal.timeout(profile.fixtureTimeoutMs),
      });
      const fixture: Fixture = await (await assertStatus(seeded, 200)).json();
      fixtures.push(fixture);
      actors.push(await activate(fixture, index));
    }
    const fixtureSetupSeconds = (performance.now() - startup) / 1000;
    const stages = [
      await runStage("baseline", actors),
      await runStage("peak", actors),
    ];
    const overload = await runStage("overload", actors);
    stages.push(overload);
    const recovered = await observeDrain();
    const backlogObserved = [...overload.samples, ...recovered.samples].some(
      (sample) => pendingJobs(sample) > 0,
    );
    stages.push(
      await runStage("recovery", actors),
      await runStage("sustained", actors),
    );
    const finalDrain = await observeDrain();
    const report = {
      generatedAt: new Date().toISOString(),
      profile,
      fixtureSetupSeconds,
      buildAndBootSeconds,
      machine: {
        os: platform(),
        release: release(),
        cpu: cpus()[0]?.model,
        cpus: availableParallelism(),
        memoryBytes: totalmem(),
        node: process.version,
      },
      topology:
        "Next production rewrite → combined Nest HTTP, dispatcher and worker → isolated PostgreSQL, Redis and local storage",
      backlogObserved,
      queueRecoverySeconds: backlogObserved ? recovered.secondsToDrain : null,
      overloadDrain: recovered,
      finalDrain,
      stages,
    };
    const output = info.outputPath("capacity.json");
    await writeFile(output, JSON.stringify(report, null, 2) + "\n");
    console.log(`Capacity results: ${output}`);
    for (const stage of stages.filter(({ stage }) => stage !== "overload")) {
      const limits = profile.thresholds;
      const operations = Object.values(stage.operations);
      const requests = operations.reduce((sum, op) => sum + op.count, 0);
      const errors = operations.reduce((sum, op) => sum + op.errors, 0);
      expect(requests, `${stage.stage} requests`).toBeGreaterThan(0);
      expect(
        errors / requests,
        `${stage.stage} error rate`,
      ).toBeLessThanOrEqual(limits.maxErrorRate);
      expect(
        stage.dropped / stage.requestedArrivals,
        `${stage.stage} drop rate`,
      ).toBeLessThanOrEqual(limits.maxDropRate);
      expect(
        stage.request.p95Ms,
        `${stage.stage} ordinary request p95`,
      ).toBeLessThanOrEqual(limits.requestP95Ms);
      if (profile.stages[stage.stage].pdfs)
        expect(
          stage.operations.pdf.p95Ms,
          `${stage.stage} PDF p95`,
        ).toBeLessThanOrEqual(limits.pdfP95Ms);
      expect(
        stage.samples.length,
        `${stage.stage} dependency samples`,
      ).toBeGreaterThan(0);
      expect(
        stage.sampleFailures,
        `${stage.stage} dependency probe failures`,
      ).toBe(0);
    }
    expect(
      recovered.secondsToDrain ?? Infinity,
      "Queue recovery time",
    ).toBeLessThanOrEqual(profile.thresholds.maxRecoverySeconds);
    expect(
      finalDrain.secondsToDrain,
      "Stable queue drain after sustained traffic",
    ).not.toBeNull();
    const failedJobs = stages.flatMap(({ samples }) =>
      samples.flatMap(({ outbox }) =>
        outbox.queues.map((queue) => queue.failed_handlers),
      ),
    );
    expect(Math.max(0, ...failedJobs), "Failed queue jobs").toBe(0);
  } finally {
    const cleanupFailures: string[] = [];
    for (const fixture of fixtures) {
      try {
        const response = await fetch(`${control}/fixtures/${fixture.id}`, {
          method: "DELETE",
          headers: controlHeaders,
          signal: AbortSignal.timeout(30_000),
        });
        if (response.status !== 204)
          cleanupFailures.push(`${fixture.id}: HTTP ${response.status}`);
      } catch (error) {
        cleanupFailures.push(`${fixture.id}: ${String(error)}`);
      }
    }
    expect(cleanupFailures, "Isolated tenant cleanup").toEqual([]);
  }
});
