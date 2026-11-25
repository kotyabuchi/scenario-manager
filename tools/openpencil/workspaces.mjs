import { sha256, stableJson } from './lib.mjs';

import { randomUUID } from 'node:crypto';
import {
  copyFile,
  lstat,
  mkdir,
  readdir,
  readFile,
  unlink,
  writeFile,
} from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WORKSPACES = 'tools/openpencil/runtime/workspaces';
const PROJECT = 'docs/designs/openpencil/project.json';
const GENERATED = 'docs/designs/openpencil/generated';
const LIBRARY = 'docs/designs/openpencil/library/manifest.json';
const FONT = 'docs/designs/openpencil/font.json';
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const id = (value) => {
  if (
    typeof value !== 'string' ||
    !/^[a-z][a-z0-9-]{0,63}$/.test(value) ||
    /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(value)
  )
    throw new Error(`作業IDが不正です: ${value}`);
  return value;
};
const relativeFile = (value) => {
  if (
    typeof value !== 'string' ||
    !value ||
    /[:\\]/.test(value) ||
    value.startsWith('/') ||
    value
      .split('/')
      .some(
        (part) =>
          !part ||
          part === '.' ||
          part === '..' ||
          part === '.git' ||
          part.startsWith('.env'),
      )
  )
    throw new Error(`扱えないファイルパスです: ${value}`);
  return value;
};
// シンボリックリンク経由で共有ファイルへ書き戻す経路も拒否する。
const safePath = async (root, file) => {
  const parts = relativeFile(file).split('/');
  let path = resolve(root);
  if ((await lstat(path)).isSymbolicLink())
    throw new Error(`リンクは扱えません: ${root}`);
  for (const part of parts) {
    path = join(path, part);
    try {
      if ((await lstat(path)).isSymbolicLink())
        throw new Error(`リンクは扱えません: ${file}`);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  return path;
};
const hashFile = async (root, file) => {
  try {
    return sha256(await readFile(await safePath(root, file)));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
};
const location = (root, batch, worker) =>
  join(resolve(root), WORKSPACES, id(batch), 'workers', id(worker));
const ownerPath = (root, batch, worker) =>
  join(resolve(root), WORKSPACES, id(batch), 'parent', `${id(worker)}.json`);
const checkHashes = async (root, hashes, label) => {
  for (const [file, expected] of Object.entries(hashes)) {
    if ((await hashFile(root, file)) !== expected)
      throw new Error(`${label}: ${file}`);
  }
};

// 証拠の内容だけでなく追加・削除も検出する。リンクや特殊ファイルは提出しない。
const evidenceHashes = async (directory) => {
  const hashes = {};
  const walk = async (file) => {
    const path = await safePath(directory, file);
    let info;
    try {
      info = await lstat(path);
    } catch (error) {
      if (error.code === 'ENOENT' && file === 'validation') return;
      throw error;
    }
    if (info.isDirectory()) {
      for (const name of (await readdir(path)).sort())
        await walk(`${file}/${name}`);
    } else if (info.isFile()) {
      hashes[file] = await hashFile(directory, file);
    } else throw new Error(`検証証拠は通常ファイルに限定します: ${file}`);
  };
  await walk('validation');
  return hashes;
};

/** 親が作る専用コピー。正本への書き込みは行わず、同じIDを上書きしない。 */
export const createWorkspace = async (
  root,
  batch,
  worker,
  { files = [], components = [] } = {},
) => {
  root = resolve(root);
  const directory = location(root, batch, worker);
  await safePath(root, relative(root, directory).split('\\').join('/'));
  if (
    !Array.isArray(components) ||
    components.some(
      (component) => typeof component !== 'string' || !component.trim(),
    ) ||
    new Set(components).size !== components.length
  )
    throw new Error('担当部品は重複のない名前の配列で指定してください。');
  const assigned = [...new Set(files.map(relativeFile))].sort();
  if (assigned.some((file) => !file.startsWith('src/')))
    throw new Error(
      'ソースの担当範囲はsrc/配下の明示したファイルに限定してください。共通設定はreport.mdで提案します。',
    );
  const generated = await json(join(root, GENERATED, 'manifest.json'));
  const contract = await json(join(root, GENERATED, 'panda.contract.json'));
  const library = await json(join(root, LIBRARY));
  const font = await json(join(root, FONT));
  const inputs = [
    ...new Set([
      PROJECT,
      LIBRARY,
      FONT,
      `${GENERATED}/manifest.json`,
      ...Object.keys(generated.files).map(
        (file) => `${GENERATED}/${relativeFile(file)}`,
      ),
      ...Object.keys(contract.sourceHashes),
      library.fig,
      font.file,
    ]),
  ].sort();
  const base = {};
  for (const file of inputs) {
    base[file] = await hashFile(root, file);
    if (!base[file]) throw new Error(`入力がありません: ${file}`);
  }
  if (
    base[library.fig] !== library.figSha256 ||
    generated.contractSha256 !== library.contractSha256
  )
    throw new Error(
      'ライブラリと契約が古いか不一致です。親が検証してください。',
    );
  for (const [file, expected] of Object.entries(generated.files)) {
    if (base[`${GENERATED}/${file}`] !== expected)
      throw new Error(`生成契約が一致しません: ${file}`);
  }
  await checkHashes(
    root,
    contract.sourceHashes,
    '生成契約の入力が古くなっています',
  );
  const sourceHashes = Object.fromEntries(
    await Promise.all(
      assigned.map(async (file) => [file, await hashFile(root, file)]),
    ),
  );
  await mkdir(dirname(directory), { recursive: true });
  await mkdir(directory);
  for (const file of inputs) {
    const target = await safePath(directory, `inputs/${file}`);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(await safePath(root, file), target);
  }
  for (const file of assigned) {
    const target = await safePath(directory, `sources/${file}`);
    await mkdir(dirname(target), { recursive: true });
    if (sourceHashes[file]) await copyFile(await safePath(root, file), target);
  }
  await copyFile(
    await safePath(root, library.fig),
    join(directory, 'candidate.fig'),
  );
  await writeFile(
    join(directory, 'report.md'),
    '# 作業結果\n\n担当範囲・変更内容・実行した検証と結果・未検証事項を記入する。\n',
    { flag: 'wx' },
  );
  await checkHashes(root, base, 'コピー中に正本が変更されました');
  await checkHashes(
    join(directory, 'inputs'),
    base,
    '入力コピーが一致しません',
  );
  await checkHashes(root, sourceHashes, 'コピー中に担当ソースが変更されました');
  const owner = {
    schemaVersion: 1,
    batch,
    worker,
    components,
    base,
    sourceHashes,
    directory: relative(root, directory).split('\\').join('/'),
  };
  await safePath(
    root,
    relative(root, ownerPath(root, batch, worker))
      .split('\\')
      .join('/'),
  );
  await mkdir(dirname(ownerPath(root, batch, worker)), { recursive: true });
  await writeFile(ownerPath(root, batch, worker), stableJson(owner), {
    flag: 'wx',
  });
  await writeFile(
    join(directory, 'assignment.json'),
    stableJson({
      schemaVersion: 1,
      batch,
      worker,
      components,
      files: assigned,
      writable: ['candidate.fig', 'sources/', 'report.md', 'validation/'],
      inputRoot: 'inputs/',
      status: 'candidate',
    }),
    { flag: 'wx' },
  );
  return { directory, files: assigned, components };
};

/** 子は候補と担当差分を提出する。提出後のファイル変更は親の検査で拒否する。 */
export const submitWorkspace = async (root, batch, worker) => {
  const directory = location(root, batch, worker);
  await safePath(root, relative(root, directory).split('\\').join('/'));
  const parentFile = await safePath(
    root,
    relative(root, ownerPath(root, batch, worker))
      .split('\\')
      .join('/'),
  );
  const owner = await json(parentFile);
  await checkHashes(
    join(directory, 'inputs'),
    owner.base,
    '入力コピーを書き換えています',
  );
  const sources = Object.fromEntries(
    await Promise.all(
      Object.keys(owner.sourceHashes).map(async (file) => [
        file,
        await hashFile(join(directory, 'sources'), file),
      ]),
    ),
  );
  const result = {
    schemaVersion: 1,
    batch,
    worker,
    status: 'candidate',
    baselineSha256: sha256(stableJson(owner)),
    figSha256: await hashFile(directory, 'candidate.fig'),
    reportSha256: await hashFile(directory, 'report.md'),
    sources,
    evidence: await evidenceHashes(directory),
  };
  if (
    !owner.components.length &&
    result.figSha256 !==
      owner.base[
        JSON.parse(await readFile(join(directory, 'inputs', LIBRARY), 'utf8'))
          .fig
      ]
  )
    throw new Error('担当部品が未指定のためfig変更は提出できません。');
  if (!result.figSha256 || !result.reportSha256)
    throw new Error('候補figとreport.mdが必要です。');
  await writeFile(join(directory, 'handoff.json'), stableJson(result), {
    flag: 'wx',
  });
  return result;
};

/** 親が全提出を同じ基準で受領し、古い入力・改変・担当ソースの重複を検出する。 */
export const verifyWorkspaces = async (root, batch, workers) => {
  if (!workers.length || new Set(workers).size !== workers.length)
    throw new Error('重複のない担当IDを指定してください。');
  const plans = [];
  const changed = new Map();
  const componentOwners = new Map();
  for (const worker of workers) {
    const directory = location(root, batch, worker);
    await safePath(root, relative(root, directory).split('\\').join('/'));
    const parentFile = await safePath(
      root,
      relative(root, ownerPath(root, batch, worker))
        .split('\\')
        .join('/'),
    );
    const owner = await json(parentFile);
    const result = await json(join(directory, 'handoff.json'));
    if (
      result.schemaVersion !== 1 ||
      !result.evidence ||
      typeof result.evidence !== 'object' ||
      Array.isArray(result.evidence) ||
      !/^[a-f0-9]{64}$/.test(result.figSha256 ?? '') ||
      !/^[a-f0-9]{64}$/.test(result.reportSha256 ?? '') ||
      !result.sources ||
      typeof result.sources !== 'object' ||
      Array.isArray(result.sources) ||
      result.status !== 'candidate' ||
      result.batch !== batch ||
      result.worker !== worker ||
      result.baselineSha256 !== sha256(stableJson(owner)) ||
      stableJson(Object.keys(result.sources).sort()) !==
        stableJson(Object.keys(owner.sourceHashes).sort())
    )
      throw new Error(`提出情報が一致しません: ${worker}`);
    await checkHashes(
      root,
      owner.base,
      '親の正本が変わっています。新しいコピーから再作業してください',
    );
    await checkHashes(
      root,
      owner.sourceHashes,
      '親の担当ソースが変わっています',
    );
    await checkHashes(
      join(directory, 'inputs'),
      owner.base,
      '入力コピーが改変されています',
    );
    await checkHashes(
      directory,
      { 'candidate.fig': result.figSha256, 'report.md': result.reportSha256 },
      '提出後に成果物が変更されています',
    );
    await checkHashes(
      join(directory, 'sources'),
      result.sources,
      '提出後にソースが変更されています',
    );
    if (
      stableJson(await evidenceHashes(directory)) !==
      stableJson(result.evidence)
    )
      throw new Error(`提出後に検証証拠が変更されています: ${worker}`);
    for (const component of owner.components) {
      if (componentOwners.has(component))
        throw new Error(
          `担当部品が競合しています: ${component} (${componentOwners.get(component)}, ${worker})`,
        );
      componentOwners.set(component, worker);
    }
    const changes = Object.keys(result.sources).filter(
      (file) => result.sources[file] !== owner.sourceHashes[file],
    );
    for (const file of changes) {
      const conflictKey = file.toLowerCase();
      if (changed.has(conflictKey))
        throw new Error(
          `担当ソースが競合しています: ${file} (${changed.get(conflictKey)}, ${worker})`,
        );
      changed.set(conflictKey, worker);
    }
    plans.push({
      worker,
      directory,
      components: owner.components,
      changes,
      candidate: join(directory, 'candidate.fig'),
      figSha256: result.figSha256,
      sourceHashes: result.sources,
      report: join(directory, 'report.md'),
      evidence: result.evidence,
    });
  }
  return plans;
};

/** 親の統合スクリプトと最終生成を一つのプロセス間ロック内で実行する。 */
export const integrateWorkspaces = async (root, batch, workers, integrate) => {
  const lock = await safePath(
    root,
    'tools/openpencil/runtime/integration.lock',
  );
  await mkdir(dirname(lock), { recursive: true });
  const owner = { token: randomUUID(), pid: process.pid, batch, workers };
  try {
    await writeFile(lock, stableJson(owner), { flag: 'wx' });
  } catch (error) {
    if (error.code === 'EEXIST')
      throw new Error(
        '別の親エージェントが統合中か、前回のロックが残っています。',
      );
    throw error;
  }
  let result;
  let failure;
  let failed = false;
  try {
    const plans = await verifyWorkspaces(root, batch, workers);
    result = await integrate(plans);
  } catch (error) {
    failure = error;
    failed = true;
  }
  try {
    if ((await json(lock)).token !== owner.token)
      throw new Error('統合ロックの所有者が変わったため解除しません。');
    await unlink(lock);
  } catch (error) {
    if (failed)
      throw new AggregateError(
        [failure, error],
        '統合処理とロック解除が失敗しました。',
      );
    throw error;
  }
  if (failed) throw failure;
  return result;
};

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const [command, batch, worker, ...args] = process.argv.slice(2);
  let result;
  if (command === 'create') {
    if (
      args.some((arg) => !/^--(files|components)=.+$/.test(arg)) ||
      new Set(args.map((arg) => arg.split('=')[0])).size !== args.length
    )
      throw new Error(
        'createのオプションは重複のない--files=... / --components=...です。',
      );
    const option = (name) =>
      args
        .find((value) => value.startsWith(`--${name}=`))
        ?.split('=')
        .slice(1)
        .join('=')
        .split(',')
        .filter(Boolean) ?? [];
    result = await createWorkspace(root, batch, worker, {
      files: option('files'),
      components: option('components'),
    });
  } else if (command === 'submit') {
    if (args.length) throw new Error('submitに追加オプションはありません。');
    result = await submitWorkspace(root, batch, worker);
  } else if (command === 'verify')
    result = await verifyWorkspaces(root, batch, [worker, ...args]);
  else if (command === 'integrate') {
    if (args.filter((arg) => arg.startsWith('--script=')).length !== 1)
      throw new Error('--scriptは一つだけ指定してください。');
    const script = args
      .find((value) => value.startsWith('--script='))
      ?.slice('--script='.length);
    if (!script) throw new Error('親が用意した--scriptを指定してください。');
    const parentDirectory = join(root, WORKSPACES, id(batch), 'parent');
    const scriptPath = await safePath(parentDirectory, script);
    result = await integrateWorkspaces(
      root,
      batch,
      [worker, ...args.filter((value) => !value.startsWith('--script='))],
      async (plans) => {
        const module = await import(pathToFileURL(scriptPath).href);
        if (typeof module.integrate !== 'function')
          throw new Error(
            '親スクリプトはintegrate({root, plans})をexportしてください。',
          );
        return module.integrate({ root, plans });
      },
    );
  } else
    throw new Error(
      'create / submit / verify / integrate を指定してください。',
    );
  process.stdout.write(stableJson(result ?? { completed: true }));
}
