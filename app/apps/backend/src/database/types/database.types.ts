import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { Pool } from 'pg';
import type * as schema from '../models/index.js';
export type AppDatabase = NodePgDatabase<typeof schema> & { $client: Pool };
export type AppTransaction = Parameters<
  Parameters<AppDatabase['transaction']>[0]
>[0];
