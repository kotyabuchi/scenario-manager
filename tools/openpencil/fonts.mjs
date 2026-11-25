import { repoPath, sha256 } from './lib.mjs';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const font = JSON.parse(
  await readFile(repoPath(root, 'docs/designs/openpencil/font.json'), 'utf8'),
);
const path = repoPath(root, font.file);
let bytes = await readFile(path).catch(() => null);
if (!bytes || sha256(bytes) !== font.sha256) {
  const response = await fetch(font.url);
  if (!response.ok) throw new Error(`フォント取得失敗: ${response.status}`);
  bytes = Buffer.from(await response.arrayBuffer());
  if (sha256(bytes) !== font.sha256)
    throw new Error('フォントの内容ハッシュが一致しません。');
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, bytes);
  const license = await fetch(font.licenseUrl);
  if (!license.ok) throw new Error('フォントのライセンスを取得できません。');
  await writeFile(resolve(dirname(path), 'OFL.txt'), await license.text());
}
process.stdout.write(
  `固定フォントを確認しました: ${font.family} / ${font.sha256}\n`,
);
