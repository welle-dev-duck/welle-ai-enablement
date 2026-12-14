export const QueueOperations = {
  PRUNE_INTERVAL_MS: 60_000,
  RETENTION_HOURS: 168,
  PRUNE_BATCH_SIZE: 500,
  PROBE_TIMEOUT_MS: 1500,
  DISPATCHER_PROBE_PORT: 3003,
  WORKER_PROBE_PORT: 3002,
} as const;

export const QueueProbePath = {
  LIVE: '/health/live',
  READY: '/health/ready',
  METRICS: '/metrics/queue',
} as const;
