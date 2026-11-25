import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const target = join(root, '.codex/config.toml');
const original = await readFile(target, 'utf8');
const begin = '# BEGIN scenario-manager OpenPencil';
const end = '# END scenario-manager OpenPencil';
const section = `${begin}\n[mcp_servers.openpencil]\ncommand = "node"\nargs = [${JSON.stringify(join(root, 'tools/openpencil/mcp.mjs'))}]\ncwd = ${JSON.stringify(root)}\nstartup_timeout_sec = 30\ntool_timeout_sec = 120\n${end}`;
if (original.includes('[mcp_servers.openpencil]') && !original.includes(begin))
  throw new Error('既存OpenPencil設定があります。上書きせず停止します。');
const updated = original.includes(begin)
  ? original.replace(new RegExp(`${begin}[\\s\\S]*?${end}`), section)
  : `${original.trimEnd()}\n\n${section}\n`;
await writeFile(target, updated);
process.stdout.write(
  'このリポジトリのCodexにOpenPencil MCPを登録しました。新しい接続セッションから反映されます。\n',
);
