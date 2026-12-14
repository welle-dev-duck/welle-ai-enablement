import { Injectable } from '@nestjs/common';
import type { JobHandler } from './interfaces/job-handler.interface.js';
import type { JobRegistration } from './interfaces/job-registration.interface.js';
@Injectable()
export class QueueHandlersService implements JobRegistration {
  private readonly handlers = new Map<string, JobHandler>();

  register(kind: string, handler: JobHandler) {
    if (this.handlers.has(kind))
      throw new Error('Duplicate queue handler: ' + kind);
    this.handlers.set(kind, handler);
  }

  async run(kind: string, payload: Record<string, unknown>, eventId: string) {
    const handler = this.handlers.get(kind);
    if (!handler) throw new Error('Unsupported queued operation.');
    await handler(payload, eventId);
  }
}
