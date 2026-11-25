import { sha256, stableJson } from './lib.mjs';
import {
  createWorkspace,
  integrateWorkspaces,
  submitWorkspace,
  verifyWorkspaces,
} from './workspaces.mjs';

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

const fixture = async (run) => {
  const root = await mkdtemp(join(tmpdir(), 'pencil-workspaces-'));
  const put = async (file, value) => {
    const path = join(root, file);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, value);
  };
  const generated = 'docs/designs/openpencil/generated';
  const fig = 'docs/designs/openpencil/library/base.fig';
  const contract = stableJson({
    sourceHashes: {
      'src/a.ts': sha256('base-a'),
      'src/b.ts': sha256('base-b'),
    },
  });
  const contractHash = sha256(contract);
  await put('src/a.ts', 'base-a');
  await put('src/b.ts', 'base-b');
  await put('docs/designs/openpencil/project.json', '{}');
  await put(
    'docs/designs/openpencil/font.json',
    stableJson({ file: 'font.ttf' }),
  );
  await put('font.ttf', 'font');
  await put(fig, 'base-fig');
  await put(
    'docs/designs/openpencil/library/manifest.json',
    stableJson({
      fig,
      figSha256: sha256('base-fig'),
      contractSha256: contractHash,
    }),
  );
  await put(`${generated}/panda.contract.json`, contract);
  await put(
    `${generated}/manifest.json`,
    stableJson({
      contractSha256: contractHash,
      files: { 'panda.contract.json': contractHash },
    }),
  );
  try {
    await run({ root, put, fig });
  } finally {
    // このテストが確保した一時フォルダーだけを削除する。
    assert.equal(dirname(root), resolve(tmpdir()));
    assert.ok(root.startsWith(join(resolve(tmpdir()), 'pencil-workspaces-')));
    await rm(root, { recursive: true, force: true });
  }
};

test('子2件は別コピーへ並列に書き込み、親が全件を受領する', () =>
  fixture(async ({ root, fig }) => {
    const [a, b] = await Promise.all([
      createWorkspace(root, 'batch', 'alpha', {
        files: ['src/a.ts'],
        components: ['Button'],
      }),
      createWorkspace(root, 'batch', 'beta', {
        files: ['src/b.ts'],
        components: ['Select'],
      }),
    ]);
    await Promise.all([
      writeFile(join(a.directory, 'candidate.fig'), 'candidate-a'),
      writeFile(join(b.directory, 'candidate.fig'), 'candidate-b'),
      writeFile(join(a.directory, 'sources/src/a.ts'), 'changed-a'),
      writeFile(join(b.directory, 'sources/src/b.ts'), 'changed-b'),
    ]);
    await Promise.all([
      submitWorkspace(root, 'batch', 'alpha'),
      submitWorkspace(root, 'batch', 'beta'),
    ]);
    const plans = await verifyWorkspaces(root, 'batch', ['alpha', 'beta']);
    assert.deepEqual(
      plans.map((plan) => plan.changes),
      [['src/a.ts'], ['src/b.ts']],
    );
    assert.equal(await readFile(join(root, fig), 'utf8'), 'base-fig');
    assert.equal(await readFile(join(root, 'src/a.ts'), 'utf8'), 'base-a');
  }));

test('同じ子IDの同時作成と二重提出を拒否する', () =>
  fixture(async ({ root }) => {
    const created = await Promise.allSettled([
      createWorkspace(root, 'batch', 'alpha'),
      createWorkspace(root, 'batch', 'alpha'),
    ]);
    assert.equal(
      created.filter((result) => result.status === 'fulfilled').length,
      1,
    );
    await submitWorkspace(root, 'batch', 'alpha');
    await assert.rejects(submitWorkspace(root, 'batch', 'alpha'), {
      code: 'EEXIST',
    });
  }));

test('正本の変更と提出後の成果物改変を検出する', () =>
  fixture(async ({ root, put }) => {
    const work = await createWorkspace(root, 'batch', 'alpha');
    await submitWorkspace(root, 'batch', 'alpha');
    await writeFile(join(work.directory, 'candidate.fig'), 'tampered');
    await assert.rejects(verifyWorkspaces(root, 'batch', ['alpha']), /提出後/);
    await writeFile(join(work.directory, 'candidate.fig'), 'base-fig');
    await put('docs/designs/openpencil/project.json', '{"changed":true}');
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha']),
      /正本が変わっています/,
    );
  }));

test('同一ソースの変更が重なった提出は自動統合しない', () =>
  fixture(async ({ root }) => {
    for (const worker of ['alpha', 'beta']) {
      const work = await createWorkspace(root, 'batch', worker, {
        files: ['src/a.ts'],
      });
      await writeFile(join(work.directory, 'sources/src/a.ts'), worker);
      await submitWorkspace(root, 'batch', worker);
    }
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha', 'beta']),
      /競合/,
    );
  }));

test('担当外パスと入力コピーの変更を拒否する', () =>
  fixture(async ({ root }) => {
    await assert.rejects(createWorkspace(root, 'batch', '../escape'), /作業ID/);
    await assert.rejects(
      createWorkspace(root, 'batch', 'alpha', { files: ['../outside'] }),
      /パス/,
    );
    await assert.rejects(
      createWorkspace(root, 'batch', 'alpha', {
        files: ['docs/designs/openpencil/project.json'],
      }),
      /src/,
    );
    const work = await createWorkspace(root, 'batch', 'alpha');
    await writeFile(
      join(work.directory, 'inputs/docs/designs/openpencil/project.json'),
      'changed',
    );
    await assert.rejects(submitWorkspace(root, 'batch', 'alpha'), /入力コピー/);
  }));

test('別の親の統合をロックで拒否し、失敗後は解除する', () =>
  fixture(async ({ root }) => {
    await createWorkspace(root, 'batch', 'alpha');
    await submitWorkspace(root, 'batch', 'alpha');
    await integrateWorkspaces(root, 'batch', ['alpha'], async (plans) => {
      assert.equal(plans.length, 1);
      await assert.rejects(
        integrateWorkspaces(root, 'batch', ['alpha'], async () => {}),
        /統合中/,
      );
      const script = `import { integrateWorkspaces } from ${JSON.stringify(new URL('./workspaces.mjs', import.meta.url).href)};
        try { await integrateWorkspaces(process.argv[1], 'batch', ['alpha'], async () => {}); process.exitCode = 2; }
        catch (error) { if (!error.message.includes('統合中')) throw error; }`;
      await promisify(execFile)(process.execPath, [
        '--input-type=module',
        '-e',
        script,
        root,
      ]);
    });
    await assert.rejects(
      integrateWorkspaces(root, 'batch', ['alpha'], async () => {
        throw new Error('failed');
      }),
      /failed/,
    );
    await assert.rejects(
      integrateWorkspaces(root, 'batch', ['alpha'], async () => {
        throw null;
      }),
      (error) => error === null,
    );
    assert.equal(
      await integrateWorkspaces(
        root,
        'batch',
        ['alpha'],
        async () => 'recovered',
      ),
      'recovered',
    );
  }));

test('検証証拠の変更・追加・削除を提出後に検出する', () =>
  fixture(async ({ root }) => {
    const work = await createWorkspace(root, 'batch', 'alpha');
    const evidence = join(work.directory, 'validation');
    await mkdir(evidence);
    await writeFile(join(evidence, 'result.json'), '{}');
    await submitWorkspace(root, 'batch', 'alpha');
    await verifyWorkspaces(root, 'batch', ['alpha']);
    await writeFile(join(evidence, 'result.json'), 'changed');
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha']),
      /検証証拠/,
    );
    await writeFile(join(evidence, 'result.json'), '{}');
    await writeFile(join(evidence, 'extra.json'), '{}');
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha']),
      /検証証拠/,
    );
    await rm(join(evidence, 'extra.json'));
    await rm(join(evidence, 'result.json'));
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha']),
      /検証証拠/,
    );
  }));

test('担当部品の重複と未割当のfig変更を拒否する', () =>
  fixture(async ({ root }) => {
    for (const worker of ['alpha', 'beta']) {
      await createWorkspace(root, 'batch', worker, { components: ['Button'] });
      await submitWorkspace(root, 'batch', worker);
    }
    await assert.rejects(
      verifyWorkspaces(root, 'batch', ['alpha', 'beta']),
      /担当部品が競合/,
    );
    const work = await createWorkspace(root, 'batch', 'gamma');
    await writeFile(join(work.directory, 'candidate.fig'), 'changed');
    await assert.rejects(
      submitWorkspace(root, 'batch', 'gamma'),
      /担当部品が未指定/,
    );
  }));
