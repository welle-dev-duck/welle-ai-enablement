import type { Request } from 'express';

export interface RateLimitedRequest extends Request {
  user?: {
    id?: string;
  } | null;
}
