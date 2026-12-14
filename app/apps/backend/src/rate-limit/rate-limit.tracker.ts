import type { RateLimitedRequest } from './interfaces/rate-limited-request.interface.js';

export function getRateLimitTracker(request: RateLimitedRequest): string {
  if (request.user?.id) {
    return `user:${request.user.id}`;
  }

  const address = request.ip || request.socket.remoteAddress || 'unknown';
  return `ip:${address}`;
}
