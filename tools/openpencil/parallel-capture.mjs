import { repoPath, stableJson } from './lib.mjs';

import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(import.meta.url);
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));

/** 独立したCanvasKit・Chromiumと出力先で採取し、全件成功後だけ親のindexを更新する。 */
export const captureParallel = async ({ root, project, generated }) => {
  const run = `capture-${randomUUID()}`;
  const manifest = await json(join(generated, 'manifest.json'));
  const jobs = project.components.map((component, index) => ({
    index,
    count: component.captures.length,
  }));
  jobs.sort((a, b) => b.count - a.count);
  let cursor = 0;
  const worker = async () => {
    while (cursor < jobs.length) {
      const { index } = jobs[cursor++];
      await new Promise((done, reject) => {
        const child = spawn(
          process.execPath,
          [script, '--worker', run, String(index), root],
          { cwd: root, windowsHide: true },
        );
        child.stdout.on('data', (chunk) => process.stdout.write(chunk));
        child.stderr.on('data', (chunk) => process.stderr.write(chunk));
        child.on('error', reject);
        child.on('close', (code) =>
          code === 0
            ? done()
            : reject(
                new Error(
                  `採取失敗: ${project.components[index].name} exit ${code}`,
                ),
              ),
        );
      });
    }
  };
  // フォント計測器・CanvasKitの状態をプロセス間で共有しない。同時実行は2件まで。
  const outcomes = await Promise.allSettled([worker(), worker()]);
  const failures = outcomes.filter((item) => item.status === 'rejected');
  if (failures.length)
    throw new AggregateError(
      failures.map((item) => item.reason),
      '全件採取が完了しなかったためindexを更新しません。',
    );
  const entries = [];
  for (let index = 0; index < project.components.length; index++) {
    const result = await json(
      join(
        root,
        'tools/openpencil/runtime/capture-batches',
        run,
        String(index),
        'index.json',
      ),
    );
    if (
      result.contractSha256 !== manifest.contractSha256 ||
      result.compatibilitySha256 !== manifest.compatibilitySha256
    )
      throw new Error('別の契約で採取された結果は統合できません。');
    entries.push(...result.captures);
  }
  const expected = project.components.flatMap((component) =>
    component.captures.flatMap((sample) =>
      Object.keys(project.viewports).map(
        (viewport) => `${component.name}/${sample.id}/${viewport}`,
      ),
    ),
  );
  const actual = new Map(entries.map((entry) => [entry.key, entry]));
  if (
    entries.length !== expected.length ||
    actual.size !== expected.length ||
    expected.some((key) => !actual.get(key)?.webParity?.passed)
  )
    throw new Error(
      '採取キーの不足・重複・不合格があります。indexを更新しません。',
    );
  const current = await json(join(generated, 'manifest.json'));
  if (current.contractSha256 !== manifest.contractSha256)
    throw new Error('採取中に契約が変わりました。');
  const output = join(root, 'tools/openpencil/captures');
  await mkdir(output, { recursive: true });
  await writeFile(
    join(output, 'index.json'),
    stableJson({
      schemaVersion: 1,
      contractSha256: manifest.contractSha256,
      compatibilitySha256: manifest.compatibilitySha256,
      captures: expected.map((key) => actual.get(key)),
    }),
  );
  process.stdout.write(
    `独立出力を親が統合しました: ${entries.length}ケース / ${run}\n`,
  );
};

if (process.argv[1] && resolve(process.argv[1]) === script) {
  const [command, run, indexText, rootArgument] = process.argv.slice(2);
  if (
    command !== '--worker' ||
    !/^capture-[a-f0-9-]{36}$/.test(run ?? '') ||
    !/^\d+$/.test(indexText ?? '')
  )
    throw new Error('内部採取プロセスの引数が不正です。');
  if (!rootArgument) throw new Error('採取元のrootを指定してください。');
  const root = resolve(rootArgument);
  const generated = join(root, 'docs/designs/openpencil/generated');
  const contract = await json(join(generated, 'panda.contract.json'));
  const index = Number(indexText);
  const component = contract.project.components[index];
  if (!component) throw new Error('採取担当がありません。');
  const { capture } = await import('./visual.mjs');
  await capture({
    root,
    // 部品名の部分一致に頼らず、担当1件だけを列挙する。ButtonとIconButtonの重複を防ぐ。
    project: { ...contract.project, components: [component] },
    generated,
    args: ['--only', `${component.name}/`],
    outputDirectory: repoPath(
      root,
      `tools/openpencil/runtime/capture-batches/${run}/${index}`,
    ),
  });
}
