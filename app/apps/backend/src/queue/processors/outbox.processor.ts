import { OutboxRepository } from '../repositories/outbox.repository.js';
import { Injectable } from '@nestjs/common';
import { QueueHandlersService } from '../queue-handlers.service.js';
import type { QueueName } from '../types/queue-routing.types.js';

@Injectable()
export class OutboxProcessor {
  constructor(
    private readonly outbox: OutboxRepository,
    private readonly handlers: QueueHandlersService,
  ) {}

  async process(id: string, queueName: QueueName) {
    const event = await this.outbox.pendingEvent(id, queueName);
    if (!event) return;
    try {
      await this.handlers.run(event.kind, event.payload, id);
    } catch (error) {
      await this.outbox.finish(id, queueName, true);
      throw error;
    }
    await this.outbox.finish(id, queueName, false);
  }
}
