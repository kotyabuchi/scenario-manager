import { toolEnvironment } from './runtime.mjs';

import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const child = spawn(
  process.execPath,
  [join(root, 'tools/openpencil/node_modules/@open-pencil/mcp/dist/stdio.mjs')],
  {
    cwd: root,
    env: toolEnvironment(root),
    stdio: 'inherit',
    windowsHide: true,
  },
);
child.on('error', (error) => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => child.kill(signal));
