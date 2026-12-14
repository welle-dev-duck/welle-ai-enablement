export const OutboxDispatch = {
  BATCH_SIZE: 20,
  POLL_MS: 1_000,
  LEASE_SECONDS: 30,
} as const;

export type OutboxPayload = Record<string, unknown>;

export type NewOutboxEvent = {
  kind: string;
  payload: OutboxPayload;
};
