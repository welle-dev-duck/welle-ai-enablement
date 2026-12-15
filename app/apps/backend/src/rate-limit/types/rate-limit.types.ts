export const RateLimitDriver = {
  MEMORY: 'memory',
  REDIS: 'redis',
} as const;

export type RateLimitDriver =
  (typeof RateLimitDriver)[keyof typeof RateLimitDriver];

export const RateLimitPolicy = {
  READ: {
    limit: 120,
    ttl: 60_000,
  },
  // Scrolling can save every 650 ms, plus navigation and manual completion.
  READING_AUTOSAVE: { limit: 120, ttl: 60_000 },
  MUTATION: {
    limit: 30,
    ttl: 60_000,
  },
  UPLOAD_TARGET: {
    limit: 10,
    ttl: 60_000,
  },
  FILE_UPLOAD: {
    limit: 20,
    ttl: 60_000,
  },
} as const;

export const BetterAuthRateLimitPolicy = {
  // Validated session reads are shared by SSR users behind one frontend IP.
  // Keep sign-in, email and credential mutations independently throttled.
  SESSION_READ: false,
  // Session handoffs share the frontend address. Better Auth extends the
  // inactivity window on every accepted request, even for different learners.
  SESSION_TRANSFER: { max: 10, window: 6 },
  DEFAULT: {
    max: 100,
    window: 60,
  },
  SIGN_UP: {
    max: 5,
    window: 60 * 60,
  },
  SIGN_IN: {
    max: 3,
    window: 10,
  },
  EMAIL_DELIVERY: {
    max: 5,
    window: 15 * 60,
  },
  CREDENTIAL_CHANGE: {
    max: 10,
    window: 15 * 60,
  },
} as const;
