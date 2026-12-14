import { randomUUIDv7 } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { spawn } from 'node:child_process';

const root = resolve(import.meta.dirname, '..');
const state = { runId: randomUUIDv7(), controlToken: randomUUIDv7() };
await mkdir(resolve(root, '.test-tmp'), { recursive: true });
await writeFile(resolve(root, '.test-tmp/preview.json'), JSON.stringify(state));
const child = spawn(process.execPath, ['.test-harness/test/browser-server.js'], {
  cwd: resolve(root, 'apps/backend'), stdio: 'inherit', windowsHide: true,
  env: { ...process.env, NODE_ENV: 'test', E2E_RUN_ID: state.runId, E2E_CONTROL_TOKEN: state.controlToken },
});
child.on('exit', (code) => { process.exitCode = code ?? 1; });
