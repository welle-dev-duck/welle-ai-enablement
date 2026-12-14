export const ProcessRole = {
  COMBINED: 'combined',
  HTTP: 'http',
  DISPATCHER: 'dispatcher',
  WORKER: 'worker',
} as const;
export type ProcessRole = (typeof ProcessRole)[keyof typeof ProcessRole];
