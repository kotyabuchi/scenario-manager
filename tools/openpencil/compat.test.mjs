import { patchComponentProperties, patchOpenTypeInterop } from './compat.mjs';
import { createNativeEngine, walkNodes } from './native.mjs';

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const json = async (path) =>
  JSON.parse(await readFile(join(root, path), 'utf8'));
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');
const run = promisify(execFile);

test('OpenType解析と保存したBadge字形の基準線を維持する', async () => {
  const source = await readFile(
    new URL(
      './node_modules/@open-pencil/core/dist/text/opentype.js',
      import.meta.url,
    ),
    'utf8',
  );
  assert.throws(() => patchOpenTypeInterop(source, '0.17.0'), /固定版/);
  assert.throws(() => patchOpenTypeInterop(`${source}\n`, '0.16.0'), /固定版/);
  const contract = await json(
    'docs/designs/openpencil/generated/panda.contract.json',
  );
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest: await json('docs/designs/openpencil/generated/manifest.json'),
  });
  const { glyphOutlineSourceSync } = await import(
    './node_modules/@open-pencil/core/dist/text/opentype.js'
  );
  assert.ok(glyphOutlineSourceSync('Noto Sans JP', 'Medium')?.glyphOf('D') > 0);
  const graph = new engine.core.SceneGraph();
  const figma = new engine.core.FigmaAPI(graph);
  const badge = figma.createComponent();
  badge.name = 'Badge glyph regression';
  const text = figma.createText();
  badge.appendChild(text);
  text.characters = 'Draft';
  text.fontName = { family: 'Noto Sans JP', style: 'Medium' };
  text.fontSize = 12;
  text.textAutoResize = 'WIDTH_AND_HEIGHT';
  await engine.renderer.prepareForExport(graph, figma.currentPage.id, [
    badge.id,
  ]);
  const original = engine.paragraph(graph.getNode(text.id));
  const baseline = original.getLineMetrics()[0].baseline;
  original.delete();
  const directory = await mkdtemp(join(tmpdir(), 'pencil-glyphs-'));
  const output = join(directory, 'glyphs.fig');
  try {
    await engine.save(graph, output);
    const saved = await engine.readFig(output);
    const node = [...saved.nodes.values()].find(
      (item) => item.type === 'TEXT' && item.text === 'Draft',
    );
    assert.ok(node);
    assert.equal(node.derivedTextGlyphs.length, 5);
    assert.ok(
      node.derivedTextGlyphs.every((glyph) => glyph.commandsBlob?.length > 0),
    );
    assert.ok(
      node.derivedTextGlyphs.every(
        (glyph) => Math.abs(glyph.y - baseline) < 0.01,
      ),
    );
  } finally {
    await unlink(output).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(directory);
  }
});

test('未検証の版・配布物には互換修正を適用しない', async () => {
  const source = await readFile(
    new URL(
      './node_modules/@open-pencil/core/dist/figma-api/components.js',
      import.meta.url,
    ),
    'utf8',
  );
  assert.throws(() => patchComponentProperties(source, '0.17.0'), /固定版/);
  assert.throws(
    () => patchComponentProperties(`${source}\n`, '0.16.0'),
    /固定版/,
  );
  assert.throws(
    () =>
      patchComponentProperties(
        patchComponentProperties(source, '0.16.0'),
        '0.16.0',
      ),
    /固定版/,
  );
});

/** 保存したHUGの寸法が文字変更・バリアント切替後にも追従することを確認する。 */
test('公開文字変更後にHUG幅を再計算し、保存再読込とFIXEDの幅を維持する', async () => {
  const contract = await json(
    'docs/designs/openpencil/generated/panda.contract.json',
  );
  const manifest = await json(
    'docs/designs/openpencil/generated/manifest.json',
  );
  const library = await json('docs/designs/openpencil/library/manifest.json');
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest,
  });
  let graph = await engine.readFig(join(root, library.fig));
  const directory = await mkdtemp(join(tmpdir(), 'pencil-hug-'));
  const output = join(directory, 'reflow.fig');
  const instance = (name) =>
    new engine.core.FigmaAPI(graph).root.children
      .find((node) => node.name === 'Examples')
      .children.find(
        (node) =>
          node.type === 'INSTANCE' && node.mainComponent?.parent?.name === name,
      );
  const property = (node, prefix) =>
    Object.keys(node.componentProperties).find((key) =>
      key.startsWith(`${prefix}#`),
    );
  const widths = [];
  try {
    for (const [label, variant, state] of [
      ['保存', 'solid', 'default'],
      ['並列テスト：保存', 'solid', 'default'],
      ['保存', 'solid', 'default'],
      ['取り消して編集へ戻る', 'outline', 'default'],
      ['処理が完了するまでお待ちください', 'solid', 'loading'],
      ['保存', 'solid', 'default'],
    ]) {
      let node = instance('Button');
      const key = property(node, state === 'loading' ? 'LoadingText' : 'Label');
      const id = node.id;
      node.setProperties({ variant, state, [key]: label });
      await engine.renderer.prepareForExport(graph, graph.pageOf(id), [id]);
      const expected = node.width;
      await engine.save(graph, output);
      graph = await engine.readFig(output);
      node = instance('Button');
      assert.equal(node.id, id);
      assert.equal(node.width, expected);
      assert.equal(node.componentProperties[key].value, label);
      assert.equal(node.componentProperties.variant.value, variant);
      assert.equal(node.componentProperties.state.value, state);
      // 保存直後の外側寸法を上で検査し、子の派生レイアウトは通常描画後に照合する。
      await engine.renderer.prepareForExport(graph, graph.pageOf(id), [id]);
      assert.equal(node.width, expected);
      const raw = graph.getNode(id);
      assert.equal(raw.primaryAxisSizing, 'HUG');
      const visible = graph
        .getChildren(id)
        .filter(
          (child) => child.visible && child.layoutPositioning !== 'ABSOLUTE',
        );
      const contents =
        visible.reduce((sum, child) => sum + child.width, 0) +
        Math.max(0, visible.length - 1) * raw.itemSpacing +
        raw.paddingLeft +
        raw.paddingRight;
      assert.ok(
        Math.abs(node.width - contents) < 0.01,
        `${node.width} != ${contents}`,
      );
      assert.ok(
        walkNodes(graph, raw).some(
          (child) => child.type === 'TEXT' && child.text === label,
        ),
      );
      widths.push(node.width);
    }
    assert.ok(widths[1] > widths[0]);
    assert.equal(widths[2], widths[0]);
    assert.equal(widths[5], widths[0]);
    let select = instance('Select');
    select.resize(240, select.height);
    select.setProperties({
      [property(select, 'Value')]: 'とても長い日本語の選択された表示値',
    });
    await engine.renderer.prepareForExport(graph, graph.pageOf(select.id), [
      select.id,
    ]);
    await engine.save(graph, output);
    graph = await engine.readFig(output);
    select = instance('Select');
    assert.equal(select.width, 240);
    assert.equal(graph.getNode(select.id).primaryAxisSizing, 'FIXED');
  } finally {
    await unlink(output).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(directory);
  }
});

/** 文書間で同じIDを持つ異なるSVGが、前の形状を再利用しないことを確認する。 */
test('異なる文書の同一ノードIDでもSVGの描画キャッシュが混ざらない', async () => {
  const contract = await json(
    'docs/designs/openpencil/generated/panda.contract.json',
  );
  const manifest = await json(
    'docs/designs/openpencil/generated/manifest.json',
  );
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest,
  });
  const make = (path) => {
    const graph = new engine.core.SceneGraph();
    const api = new engine.core.FigmaAPI(graph);
    const node = api.createNodeFromSvg(
      `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><path fill="#000000" d="${path}"/></svg>`,
    );
    return { graph, id: node.id };
  };
  const original = make('M1 1H19V19H1Z');
  const shape = make('M1 1H19L1 19Z');
  const directory = await mkdtemp(join(tmpdir(), 'pencil-svg-cache-'));
  const first = join(directory, 'square.png'),
    second = join(directory, 'triangle.png'),
    third = join(directory, 'square-again.png');
  const source = join(directory, 'source.fig');
  try {
    await engine.save(original.graph, source);
    const a = await engine.readFig(source),
      b = await engine.readFig(source);
    const id = new engine.core.FigmaAPI(a).currentPage.children[0].id;
    const from = walkNodes(shape.graph, shape.graph.getNode(shape.id)).find(
      (node) => node.type === 'VECTOR',
    );
    const target = walkNodes(b, b.getNode(id)).find(
      (node) => node.type === 'VECTOR',
    );
    assert.ok(from && target);
    b.updateNode(target.id, {
      ...from,
      id: target.id,
      parentId: target.parentId,
    });
    const square = { graph: a, id },
      triangle = { graph: b, id };
    await engine.renderNative(square.graph, square.id, first);
    await engine.renderNative(triangle.graph, triangle.id, second);
    await engine.renderNative(square.graph, square.id, third);
    assert.notEqual(
      digest(await readFile(first)),
      digest(await readFile(second)),
    );
    assert.equal(digest(await readFile(first)), digest(await readFile(third)));
  } finally {
    for (const file of [first, second, third, source])
      await unlink(file).catch((error) => {
        if (error.code !== 'ENOENT') throw error;
      });
    await rmdir(directory);
  }
});

/** 実ライブラリから作ったインスタンスの公開APIを、切替直後と保存後に照合する。 */
test('VARIANTと文字・Booleanの取得値を保存前後で維持する', async () => {
  const contract = await json(
    'docs/designs/openpencil/generated/panda.contract.json',
  );
  const manifest = await json(
    'docs/designs/openpencil/generated/manifest.json',
  );
  const library = await json('docs/designs/openpencil/library/manifest.json');
  const libraryPath = join(root, library.fig);
  const original = await readFile(libraryPath);
  const engine = await createNativeEngine({
    root,
    project: contract.project,
    contract,
    manifest,
  });
  const graph = await engine.readFig(libraryPath);
  const figma = new engine.core.FigmaAPI(graph);
  const button = figma.currentPage.children.find(
    (node) => node.name === 'Button',
  );
  const select = figma.currentPage.children.find(
    (node) => node.name === 'Select',
  );
  assert.ok(button);
  assert.ok(select);
  const labelKey = Object.keys(button.componentPropertyDefinitions).find(
    (key) => key.startsWith('Label#'),
  );
  const valueKey = Object.keys(select.componentPropertyDefinitions).find(
    (key) => key.startsWith('Value#'),
  );
  assert.ok(labelKey);
  assert.ok(valueKey);
  const visibleKey = button.addComponentProperty('ShowLabel', 'BOOLEAN', true);
  for (const variant of button.children) {
    const text = variant.findOne((node) => node.type === 'TEXT');
    assert.ok(text);
    text.componentPropertyReferences = {
      ...text.componentPropertyReferences,
      visible: visibleKey,
    };
  }
  const page = figma.createPage();
  page.name = 'Compatibility regression';
  figma.currentPage = page;
  const first = button.children[0].createInstance();
  first.name = 'Button partial switch';
  assert.equal(first.componentProperties.variant.value, 'solid');
  assert.equal(first.componentProperties[visibleKey].value, true);
  first.setProperties({ variant: 'outline' });
  assert.equal(first.componentProperties.variant.value, 'outline');
  assert.equal(first.componentProperties.size.value, 'md');
  first.setProperties({
    status: 'danger',
    size: 'sm',
    state: 'loading',
    [labelKey]: '変更を保存',
    [visibleKey]: false,
  });
  const second = select.children[0].createInstance();
  second.name = 'Select non-default';
  second.setProperties({
    variant: 'minimal',
    state: 'multiple',
    [valueKey]: '保存先を選択',
  });
  second.resize(320, second.height);
  const composite = figma.createComponent();
  composite.name = 'Composite';
  const nested = button.children[0].createInstance();
  nested.setProperties({ variant: 'outline', status: 'danger' });
  composite.appendChild(nested);
  const composed = composite.createInstance();
  composed.name = 'Nested instance';
  const verify = (api) => {
    const savedPage = api.root.children.find((node) => node.name === page.name);
    assert.ok(savedPage);
    const savedButton = savedPage.children.find(
      (node) => node.name === first.name,
    );
    const savedSelect = savedPage.children.find(
      (node) => node.name === second.name,
    );
    assert.ok(savedButton);
    assert.ok(savedSelect);
    for (const [key, expected] of Object.entries({
      variant: 'outline',
      status: 'danger',
      size: 'sm',
      state: 'loading',
    })) {
      assert.equal(savedButton.componentProperties[key].value, expected, key);
    }
    const properties = savedButton.componentProperties;
    const label = Object.values(properties).find(
      (property) => property.type === 'TEXT' && property.value === '変更を保存',
    );
    const visible = Object.values(properties).find(
      (property) => property.type === 'BOOLEAN',
    );
    assert.ok(label);
    assert.equal(visible?.value, false);
    assert.equal(savedSelect.componentProperties.variant.value, 'minimal');
    assert.equal(savedSelect.componentProperties.state.value, 'multiple');
    assert.equal(
      Object.values(savedSelect.componentProperties).find(
        (property) => property.type === 'TEXT',
      )?.value,
      '保存先を選択',
    );
    assert.equal(savedSelect.width, 320);
    assert.equal(savedButton.mainComponent?.parent?.name, 'Button');
    assert.equal(savedSelect.mainComponent?.parent?.name, 'Select');
    const savedComposite = savedPage.children.find(
      (node) => node.name === composed.name,
    );
    const nestedInstance = savedComposite?.findOne(
      (node) => node.type === 'INSTANCE',
    );
    assert.ok(nestedInstance);
    assert.equal(
      nestedInstance.componentProperties.variant.value,
      'outline',
      '入れ子の参照先',
    );
    assert.equal(nestedInstance.componentProperties.status.value, 'danger');
  };
  verify(figma);
  assert.equal(
    button.componentPropertyDefinitions.variant.defaultValue,
    'solid',
  );
  first.setProperties({ variant: 'solid' });
  assert.equal(first.componentProperties.variant.value, 'solid');
  first.setProperties({ variant: 'outline' });
  verify(figma);
  const directory = await mkdtemp(join(tmpdir(), 'pencil-compat-'));
  const output = join(directory, 'roundtrip.fig');
  try {
    await engine.save(graph, output);
    const saved = await engine.readFig(output);
    verify(new engine.core.FigmaAPI(saved));
    const code = `const page = figma.root.children.find(node => node.name === 'Compatibility regression'); return page.children.filter(node => node.type === 'INSTANCE').map(node => ({name: node.name, properties: node.componentProperties}));`;
    const { stdout } = await run(
      process.execPath,
      [
        join(root, 'tools/openpencil/cli.mjs'),
        'eval',
        output,
        '--code',
        code,
        '--json',
      ],
      { cwd: root, windowsHide: true, timeout: 60000 },
    );
    const returned = JSON.parse(stdout);
    const cliButton = returned.find((node) => node.name === first.name);
    const cliSelect = returned.find((node) => node.name === second.name);
    assert.equal(cliButton?.properties.variant.value, 'outline');
    assert.equal(cliButton?.properties.size.value, 'sm');
    assert.equal(cliButton?.properties.state.value, 'loading');
    assert.equal(cliSelect?.properties.variant.value, 'minimal');
    assert.equal(cliSelect?.properties.state.value, 'multiple');
    assert.equal(digest(await readFile(libraryPath)), digest(original));
  } finally {
    await unlink(output).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    await rmdir(directory);
  }
});
