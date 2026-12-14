import type { AppTransaction } from '../../database/types/database.types.js';
import type { OutboxPayload } from '../types/outbox.types.js';
import type { QueueLane } from '../types/queue-routing.types.js';

export interface OutboxPublisher {
  publish(kind: string, payload: OutboxPayload): Promise<string>;
}

export interface TransactionalOutbox {
  enqueue(
    transaction: AppTransaction,
    kind: string,
    payload: OutboxPayload,
    lane?: QueueLane,
  ): Promise<string>;
}
