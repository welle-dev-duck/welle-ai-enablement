import { and, isNull } from 'drizzle-orm';
import { workOutbox } from '../models/outbox.schema.js';

export const pendingOutboxEvent = and(
  isNull(workOutbox.processedAt),
  isNull(workOutbox.failedAt),
);
