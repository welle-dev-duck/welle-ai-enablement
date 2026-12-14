import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

import type { RateLimitedRequest } from './interfaces/rate-limited-request.interface.js';
import { getRateLimitTracker } from './rate-limit.tracker.js';

@Injectable()
export class UserAwareThrottlerGuard extends ThrottlerGuard {
  protected getTracker(request: RateLimitedRequest): Promise<string> {
    return Promise.resolve(getRateLimitTracker(request));
  }
}
