import type { JobHandler } from './job-handler.interface.js';

export interface JobRegistration {
  register(kind: string, handler: JobHandler): void;
}
