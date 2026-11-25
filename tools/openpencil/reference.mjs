import { repoPath, sha256, stableJson } from './lib.mjs';
import {
  createNativeEngine,
  prepareWebPage,
  renderWebModel,
} from './native.mjs';

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

/** PNGは指定した.figフレームから機械的に生成し、対応の取り違えを防ぐ。 */
export const freezeReference = async ({ root, generated, args }) => {
  const [input, nodeId, captureKey, key] = args;
  if (!input || !nodeId || !captureKey || !key || !/^[a-z0-9-]+$/.test(key))
    throw new Error(
      'figパス、nodeId、captureKey、英小文字の参照名を指定してください。',
    );
  const source = await readFile(repoPath(root, input));
  const figHash = sha256(source);
  const output = join(root, 'docs/designs/openpencil/references', key);
  await mkdir(output, { recursive: true });
  const fig = join(output, `${figHash}.fig`);
  const png = join(output, `${figHash}.png`);
  const referencePath = join(output, 'reference.json');
  try {
    const existing = JSON.parse(await readFile(referencePath, 'utf8'));
    if (existing.status === 'approved')
      throw new Error(
        '採用済み参照を上書きできません。別の参照名を使ってください。',
      );
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  await copyFile(repoPath(root, input), fig);
  const contract = JSON.parse(
    await readFile(join(generated, 'panda.contract.json'), 'utf8'),
  );
  const manifestInput = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest: manifestInput,
  });
  const graph = await engine.readFig(fig);
  if (!graph.getNode(nodeId))
    throw new Error('指定したフレームが保存ファイルにありません。');
  await engine.renderNative(
    graph,
    nodeId,
    join(output, `${figHash}.native.png`),
  );
  const require = createRequire(join(root, 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= join(
    require('node:os').homedir(),
    'AppData/Local/ms-playwright',
  );
  const { chromium } = require('playwright'),
    browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await prepareWebPage(page, engine, contract.project.storybookUrl);
    await renderWebModel(page, engine.webModel(graph, nodeId), png);
  } finally {
    await browser.close();
  }
  const manifest = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  const reference = {
    schemaVersion: 1,
    renderer: 'chromium-from-saved-layers',
    status: 'draft',
    approvalReason: '',
    captureKey,
    contractSha256: manifest.contractSha256,
    compatibilitySha256: manifest.compatibilitySha256,
    fig: relative(root, fig).split('\\').join('/'),
    figSha256: figHash,
    nodeId,
    png: relative(root, png).split('\\').join('/'),
    pngSha256: sha256(await readFile(png)),
  };
  await writeFile(referencePath, stableJson(reference));
  process.stdout.write(
    `デザイン参照をdraftで固定しました: ${relative(root, referencePath)}\n`,
  );
};
