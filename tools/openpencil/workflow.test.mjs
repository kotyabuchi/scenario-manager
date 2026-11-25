import {
  aliasTarget,
  dimension,
  putToken,
  repoPath,
  sha256,
  stableJson,
} from './lib.mjs';
import { assertTokenImport, portableTokenPath } from './validation.mjs';
import { imageDifference } from './visual.mjs';

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';

const require = createRequire(import.meta.url);

test('小数名のトークンを親子の階層に分割しない', () => {
  assert.deepEqual(portableTokenPath(['spacing', '0.5']), ['spacing', '0_5']);
});
test('取り込み件数不足とスキップを成功扱いしない', () => {
  assert.doesNotThrow(() =>
    assertTokenImport({ added: 719, updated: 0, skipped: [], issues: [] }, 719),
  );
  assert.throws(() =>
    assertTokenImport({ added: 696, updated: 0, skipped: [], issues: [] }, 719),
  );
  assert.throws(() =>
    assertTokenImport(
      { added: 719, updated: 0, skipped: ['color'], issues: [] },
      719,
    ),
  );
});
const { PNG } = require('pngjs');

test('トークンのキー順が異なっても同じ契約ハッシュになる', () => {
  assert.equal(
    sha256(stableJson({ b: { d: 1, c: 2 }, a: 3 })),
    sha256(stableJson({ a: 3, b: { c: 2, d: 1 } })),
  );
});
test('相対値を勝手にpxへ変換しない', () => {
  assert.deepEqual(dimension('1.5rem'), { value: 1.5, unit: 'rem' });
  assert.deepEqual(dimension('0'), { value: 0, unit: 'px' });
  assert.equal(dimension('100%'), undefined);
  assert.equal(dimension('calc(100% - 4px)'), undefined);
});
test('全体参照と複合値を区別する', () => {
  assert.equal(aliasTarget('{colors.paper}'), 'colors.paper');
  assert.equal(aliasTarget('0 4px 16px {colors.paper}'), undefined);
});
test('参照先を持つトークンを上書きしない', () => {
  const tree = {};
  putToken(tree, ['colors', 'bg', 'card'], {
    $type: 'color',
    $value: '{colors.paper}',
  });
  assert.deepEqual(tree, {
    colors: { bg: { card: { $type: 'color', $value: '{colors.paper}' } } },
  });
});
test('リポジトリ外のパスを拒否する', () => {
  const root = resolve('test-root');
  assert.throws(() => repoPath(root, '../outside'));
  assert.equal(repoPath(root, 'inside.json'), resolve(root, 'inside.json'));
});
test('画像寸法が違うと補正せず失敗する', () => {
  assert.throws(() =>
    imageDifference(
      new PNG({ width: 2, height: 2 }),
      new PNG({ width: 3, height: 2 }),
      { pixelThreshold: 0.1, maxDifferentPixelRatio: 0.005 },
    ),
  );
});
test('同じ画像は合格し、色が異なる画像は固定閾値で不合格になる', () => {
  const first = new PNG({ width: 2, height: 2 });
  first.data.fill(255);
  const second = new PNG({ width: 2, height: 2 });
  second.data.fill(0);
  for (let index = 3; index < second.data.length; index += 4)
    second.data[index] = 255;
  const settings = { pixelThreshold: 0.1, maxDifferentPixelRatio: 0.005 };
  assert.equal(imageDifference(first, first, settings).passed, true);
  assert.equal(imageDifference(first, second, settings).passed, false);
});

test('レシピの条件付きスタイルを後続のcompoundより先に適用する', async () => {
  const { resolveRecipe } = await import('./matrix.mjs');
  const recipe = {
    base: {
      color: 'default',
      _disabled: { color: 'disabled', opacity: 'disabled' },
    },
    variants: { variant: { solid: {} } },
    compoundVariants: [{ variant: 'solid', css: { color: 'solid' } }],
  };
  assert.deepEqual(
    resolveRecipe(recipe, { variant: 'solid', disabled: true }, 'default')
      .color,
    'solid',
  );
  assert.equal(
    resolveRecipe(recipe, { variant: 'solid', disabled: true }, 'default')
      .opacity,
    'disabled',
  );
});

test('opacity変数と透明色をfigに保存しても値を失わない', async () => {
  const { readFile, mkdtemp, unlink, rmdir } = await import('node:fs/promises');
  const { tmpdir } = await import('node:os');
  const { fileURLToPath } = await import('node:url');
  const { join } = await import('node:path');
  const { createNativeEngine } = await import('./native.mjs');
  const root = resolve(fileURLToPath(new URL('../../', import.meta.url)));
  const contract = JSON.parse(
    await readFile(
      join(root, 'docs/designs/openpencil/generated/panda.contract.json'),
      'utf8',
    ),
  );
  const manifest = JSON.parse(
    await readFile(
      join(root, 'docs/designs/openpencil/generated/manifest.json'),
      'utf8',
    ),
  );
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest,
  });
  const result = await engine.calibrate({
    html: '<div style="display:flex;width:40px;height:24px;padding:0 20px;opacity:0.5;background:transparent"></div>',
    snapshot: {
      width: 40,
      height: 24,
      svgs: [],
      metrics: [
        {
          opacity: 0.5,
          gap: '0px',
          paddingLeft: 20,
          paddingRight: 20,
          paddingTop: 0,
          paddingBottom: 0,
        },
      ],
    },
    component: { name: 'Button' },
    sample: {
      bindings: {
        opacity: 'opacity.disabled',
        'fills/0/color': 'colors.transparent',
      },
    },
    key: 'opacity-regression',
  });
  const directory = await mkdtemp(join(tmpdir(), 'scenario-manager-pencil-'));
  const path = join(directory, 'opacity.fig');
  try {
    await engine.save(result.graph, path);
    const saved = await engine.readFig(path),
      node = [...saved.nodes.values()].find(
        (n) => n.type === 'COMPONENT' && n.name === 'opacity-regression',
      );
    assert.ok(node);
    assert.equal(node.opacity, 0.5);
    assert.equal(node.variableBindingScales.opacity, 0.01);
    const color = saved.resolveColorVariableForNode(
      node.id,
      node.boundVariables['fills/0/color'],
    );
    assert.equal(color.a, 0);
    assert.match(engine.webModel(saved, node.id).svg, /\/ 0\)/);
  } finally {
    await unlink(path);
    await rmdir(directory);
  }
});
