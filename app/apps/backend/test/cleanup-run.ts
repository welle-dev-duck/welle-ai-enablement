import { cleanupTestRun } from './support/test-database.js';
if (!process.env.E2E_RUN_ID)
  throw new Error(
    'Provide the exact E2E_RUN_ID to clean up; wildcard cleanup is not supported.',
  );
await cleanupTestRun(process.env.E2E_RUN_ID);
