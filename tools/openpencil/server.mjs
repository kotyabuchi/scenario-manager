import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
mkdirSync(join(root, 'tools/openpencil/runtime'), { recursive: true });
process.env.PORT = '17600';
process.env.OPENPENCIL_MCP_ROOT = root;
process.env.OPENPENCIL_MCP_DISCOVERY_PATH = join(
  root,
  'tools/openpencil/runtime/mcp.json',
);
await import('./node_modules/@open-pencil/mcp/dist/index.mjs');
