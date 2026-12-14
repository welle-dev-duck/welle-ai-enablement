import { randomUUIDv7 } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { QueueHandlersService } from './queue-handlers.service.js';

describe('QueueHandlersService', () => {
  it('runs the registered handler and rejects duplicate or unknown kinds', async () => {
    const handlers = new QueueHandlersService();
    const existing = vi.fn(async () => undefined);
    const payload = { ready: true };
    const eventId = randomUUIDv7();

    handlers.register('test.job', existing);
    expect(() => handlers.register('test.job', vi.fn())).toThrow(
      'Duplicate queue handler: test.job',
    );
    await handlers.run('test.job', payload, eventId);
    expect(existing).toHaveBeenCalledExactlyOnceWith(payload, eventId);
    await expect(
      handlers.run('test.unknown', payload, eventId),
    ).rejects.toThrow('Unsupported queued operation.');
  });
});
