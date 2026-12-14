export const CacheBackend = {
  MEMORY: 'memory',
  REDIS: 'redis',
} as const;

export type CacheBackend = (typeof CacheBackend)[keyof typeof CacheBackend];
