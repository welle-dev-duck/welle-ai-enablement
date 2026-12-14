export const QueueName = {
  LEGACY: 'work',
  FAST: 'work-fast',
} as const;
export type QueueName = (typeof QueueName)[keyof typeof QueueName];
export type QueueLane = Exclude<QueueName, typeof QueueName.LEGACY>;

export const QueueRouting = {
  LEGACY: 'legacy',
  SPLIT: 'split',
} as const;
export type QueueRouting = (typeof QueueRouting)[keyof typeof QueueRouting];
