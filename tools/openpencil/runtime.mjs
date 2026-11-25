import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

/** Windowsアプリの検出ファイルを使う。認証トークンは出力しない。 */
export const toolEnvironment = (root) => {
  const env = { ...process.env, OPENPENCIL_MCP_ROOT: root };
  if (process.platform === 'win32' && !env.OPENPENCIL_MCP_DISCOVERY_PATH) {
    const candidates = [
      join(root, 'tools/openpencil/runtime/mcp.json'),
      join(homedir(), 'AppData/Local/OpenPencil/mcp.json'),
      join(
        homedir(),
        'AppData/Local/Packages/OpenAI.Codex_2p2nqsd0c76g0/LocalCache/Local/OpenPencil/mcp.json',
      ),
    ];
    const discovery = candidates.find((path) => existsSync(path));
    if (discovery) env.OPENPENCIL_MCP_DISCOVERY_PATH = discovery;
  }
  return env;
};
