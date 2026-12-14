import type { RateLimitedRequest } from './interfaces/rate-limited-request.interface.js';
import { getRateLimitTracker } from './rate-limit.tracker.js';

describe('getRateLimitTracker', () => {
  it('uses an authenticated user ID instead of a shared IP address', () => {
    const request = {
      ip: '192.0.2.1',
      user: { id: '0199a832-21b1-7000-8000-000000000001' },
    } as RateLimitedRequest;

    expect(getRateLimitTracker(request)).toBe(
      'user:0199a832-21b1-7000-8000-000000000001',
    );
  });

  it('falls back to the request IP for anonymous traffic', () => {
    const request = {
      ip: '192.0.2.2',
      socket: {},
    } as RateLimitedRequest;

    expect(getRateLimitTracker(request)).toBe('ip:192.0.2.2');
  });

  it('uses the socket address when Express has no resolved IP', () => {
    const request = {
      ip: '',
      socket: { remoteAddress: '192.0.2.3' },
    } as RateLimitedRequest;

    expect(getRateLimitTracker(request)).toBe('ip:192.0.2.3');
  });
});
