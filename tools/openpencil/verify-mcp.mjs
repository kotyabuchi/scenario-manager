import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const child = spawn(
  process.execPath,
  [join(root, 'tools/openpencil/mcp.mjs')],
  { cwd: root, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true },
);
const pending = new Map();
let id = 0;
let errors = '';
child.stderr.on('data', (data) => {
  errors = `${errors}${data}`.slice(-2000);
});
createInterface({ input: child.stdout }).on('line', (line) => {
  const response = JSON.parse(line);
  const entry = pending.get(response.id);
  if (!entry) return;
  pending.delete(response.id);
  clearTimeout(entry.timer);
  if (response.error) entry.reject(new Error(response.error.message));
  else entry.resolve(response.result);
});
const request = (method, params) =>
  new Promise((resolveResult, reject) => {
    const requestId = ++id;
    const timer = setTimeout(() => {
      pending.delete(requestId);
      reject(new Error(`MCP応答タイムアウト: ${method} ${errors}`));
    }, 20000);
    pending.set(requestId, { resolve: resolveResult, reject, timer });
    child.stdin.write(
      `${JSON.stringify({ jsonrpc: '2.0', id: requestId, method, params })}\n`,
    );
  });
try {
  const server = await request('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'scenario-manager-setup-check', version: '1.0.0' },
  });
  child.stdin.write(
    `${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`,
  );
  const catalog = await request('tools/list', {});
  if (!catalog.tools.some((tool) => tool.name === 'list_documents'))
    throw new Error('文書一覧ツールが公開されていません。');
  const documents = await request('tools/call', {
    name: 'list_documents',
    arguments: {},
  });
  if (documents.isError) throw new Error('デスクトップ文書を取得できません。');
  process.stdout.write(
    JSON.stringify(
      {
        server: server.serverInfo,
        toolCount: catalog.tools.length,
        liveDocumentRead: true,
      },
      null,
      2,
    ),
  );
} catch (error) {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
} finally {
  child.stdin.end();
  child.kill();
}
