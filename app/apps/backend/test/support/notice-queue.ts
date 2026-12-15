import { Queue } from 'bullmq';
export function noticeQueue(database: { id: string }) {
  return new Queue(
    process.env.E2E_QUEUE_ROUTING === 'split' ? 'work-fast' : 'work',
    {
      prefix: 'welle-test-' + database.id,
      connection: { host: '127.0.0.1', port: 56380 },
    },
  );
}
export async function replayRecent(transport: Queue) {
  const jobs = await transport.getJobs(['completed'], 0, 11);
  expect(jobs.length).toBeGreaterThanOrEqual(2);
  for (const job of jobs)
    await job.retry('completed', { resetAttemptsStarted: true });
  await vi.waitFor(
    async () => {
      for (const job of jobs) expect(await job.getState()).toBe('completed');
    },
    { timeout: 10000 },
  );
}
