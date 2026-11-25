import { verifyBehavior } from './behavior.mjs';
import { expectedBehaviorKeys } from './behavior-additions.mjs';
import { repoPath, sha256, stableJson } from './lib.mjs';
import {
  createNativeEngine,
  prepareWebPage,
  renderWebModel,
  walkNodes,
} from './native.mjs';
import { imageDifference } from './visual.mjs';

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

const { cloneNodeProps } = await import('@open-pencil/scene-graph/copy');
const { variantValues } = await import(
  './node_modules/@open-pencil/core/dist/editor/components/variants/model.js'
);
const require = createRequire(import.meta.url),
  { PNG } = require('pngjs');

const sameProperties = (a, b) => stableJson(a) === stableJson(b);
const variantName = (properties) =>
  Object.entries(properties)
    .map(([key, value]) => `${key}=${value}`)
    .join(', ');

/** 一つの文書に統合し、変数IDは色値ではなく元の変数名で再対応する。 */
export const cloneComponent = (target, source, node, parentId) => {
  const props = cloneNodeProps(node, null);
  props.componentKey = null;
  props.boundVariables = Object.fromEntries(
    Object.entries(node.boundVariables).map(([field, id]) => {
      const name = source.variables.get(id)?.name,
        variable = [...target.variables.values()].find((v) => v.name === name);
      if (!variable) throw new Error(`変数の対応がありません: ${name}`);
      return [field, variable.id];
    }),
  );
  const copy = target.createNode(node.type, parentId, props);
  for (const id of node.childIds)
    cloneComponent(target, source, source.getNode(id), copy.id);
  return copy;
};

export const buildLibrary = async ({ root, project, generated, runCli }) => {
  const manifest = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  const contract = JSON.parse(
    await readFile(join(generated, 'panda.contract.json'), 'utf8'),
  );
  const captures = JSON.parse(
    await readFile(join(root, 'tools/openpencil/captures/index.json'), 'utf8'),
  );
  if (captures.contractSha256 !== manifest.contractSha256)
    throw new Error('採取した契約が古くなっています。');
  const expected =
    project.components.reduce((sum, c) => sum + c.captures.length, 0) *
    Object.keys(project.viewports).length;
  if (
    captures.captures.length !== expected ||
    captures.captures.some((c) => !c.webParity?.passed)
  )
    throw new Error(
      '全ケースの保存レイヤー照合が通るまでライブラリ化しません。',
    );
  for (const capture of captures.captures) {
    if (
      sha256(await readFile(repoPath(root, capture.png))) !==
        capture.pngSha256 ||
      sha256(await readFile(repoPath(root, capture.fig))) !== capture.figSha256
    )
      throw new Error(`採取後にファイルが変更されています: ${capture.key}`);
  }
  const engine = await createNativeEngine({
    root,
    project,
    contract,
    manifest,
  });
  const first = captures.captures[0],
    graph = await engine.readFig(repoPath(root, first.fig));
  const figma = new engine.core.FigmaAPI(graph),
    page = figma.currentPage;
  page.name = 'Components';
  for (const child of [...page.children]) child.remove();
  const sets = [];
  for (const component of project.components) {
    const variants = [];
    const cellHeight =
      Math.max(
        ...captures.captures
          .filter((capture) => capture.key.startsWith(`${component.name}/`))
          .map((capture) => capture.height),
      ) + 48;
    for (const [index, sample] of component.captures.entries()) {
      const key = `${component.name}/${sample.id}/desktop`;
      const capture = captures.captures.find((c) => c.key === key);
      if (!capture) throw new Error(`部品がありません: ${key}`);
      const source = await engine.readFig(repoPath(root, capture.fig));
      const node = cloneComponent(
        graph,
        source,
        source.getNode(capture.rootNodeId),
        page.id,
      );
      if (component.name === 'Select')
        graph.updateNode(node.id, { width: 320 });
      graph.updateNode(node.id, {
        name: variantName(sample.designProperties),
        x: (index % 4) * Math.max(320, node.width + 32),
        y: Math.floor(index / 4) * cellHeight,
      });
      variants.push(figma.getNodeById(node.id));
    }
    const set = figma.combineAsVariants(variants, page);
    set.name = component.name;
    graph.updateNode(set.id, {
      componentKey: `scenario-manager/${component.name.toLowerCase()}`,
    });
    set.x = sets.reduce(
      (offset, previous) => offset + figma.getNodeById(previous.id).width + 96,
      0,
    );
    set.y = 0;
    const textProperties = {};
    if (['Button', 'Select', 'Badge'].includes(component.name)) {
      for (const [name, value] of component.name === 'Button'
        ? [
            ['Label', 'Button'],
            ['LoadingText', 'Loading...'],
          ]
        : component.name === 'Badge'
          ? [[component.textProperty, component.defaultLabel]]
          : [['Value', 'システムを選択']])
        textProperties[name] = set.addComponentProperty(name, 'TEXT', value);
      for (const [index, variant] of variants.entries()) {
        const text = variant.findOne((n) => n.type === 'TEXT');
        if (!text) throw new Error('編集用の文字レイヤーがありません。');
        // 取り込み由来の中間フレームは文字幅を固定するため、Fillテキストを直接配置する。
        if (component.name === 'Select') {
          const wrapper = text.parent;
          const optical = wrapper.paddingBottom - wrapper.paddingTop;
          const caret = variant.children.find(
            (child) => child.id !== wrapper.id,
          );
          graph.reparentNode(text.id, variant.id);
          graph.reorderChild(text.id, variant.id, 0);
          wrapper.remove();
          variant.paddingBottom += optical;
          if (caret) caret.paddingTop += optical / 2;
          text.textAutoResize = 'HEIGHT';
          text.layoutGrow = 1;
        }
        const property =
          component.name === 'Button'
            ? component.captures[index].args.loading
              ? 'LoadingText'
              : 'Label'
            : component.name === 'Badge'
              ? component.textProperty
              : 'Value';
        text.componentPropertyReferences = {
          characters: textProperties[property],
        };
      }
    }
    const defaults =
      contract.components.find((item) => item.name === component.name)
        .recipeDefinition.defaultVariants ?? {};
    const preferred = variants.find((variant) => {
      const values = variantValues(graph, set.id, graph.getNode(variant.id));
      return Object.entries(values).every(([name, value]) => {
        const expected = name === 'state' ? 'default' : defaults[name];
        return expected === undefined || value === String(expected);
      });
    });
    if (preferred) {
      graph.reorderChild(preferred.id, set.id, 0);
      const defaults = variantValues(
        graph,
        set.id,
        graph.getNode(preferred.id),
      );
      graph.updateNode(set.id, {
        componentPropertyDefinitions: graph
          .getNode(set.id)
          .componentPropertyDefinitions.map((definition) =>
            definition.type === 'VARIANT'
              ? { ...definition, defaultValue: defaults[definition.name] }
              : definition,
          ),
      });
    }
    sets.push({ name: component.name, id: set.id, textProperties });
  }
  // 実際のインスタンスを、編集の入口として同じファイルに置く。
  const examples = figma.createPage();
  examples.name = 'Examples';
  figma.currentPage = examples;
  for (const [index, setInfo] of sets.entries()) {
    const set = figma.getNodeById(setInfo.id);
    const master = set.children[0];
    const instance = master.createInstance();
    instance.x = 32;
    instance.y = 32 + index * 260;
    if (setInfo.name === 'Select') {
      const component = project.components.find(
        (item) => item.name === setInfo.name,
      );
      const values = variantValues(graph, set.id, graph.getNode(master.id));
      const sample = component.captures.find((item) =>
        sameProperties(item.designProperties, values),
      );
      const reference =
        captures.captures.find(
          (item) => item.key === `Select/${sample.id}/mobile`,
        ) ??
        captures.captures.find(
          (item) => item.key === `Select/${sample.id}/desktop`,
        );
      if (instance.width !== reference.width)
        instance.resize(reference.width, instance.height);
    }
  }
  const runtime = join(root, 'tools/openpencil/runtime');
  await mkdir(runtime, { recursive: true });
  const candidate = join(runtime, 'library-candidate.fig');
  await engine.save(graph, candidate);
  const saved = await engine.readFig(candidate),
    savedFigma = new engine.core.FigmaAPI(saved);
  const savedSets = sets.map((info) => {
    const set = [...saved.nodes.values()].find(
      (n) => n.type === 'COMPONENT_SET' && n.name === info.name,
    );
    if (!set) throw new Error(`保存した部品集合がありません: ${info.name}`);
    const proxy = savedFigma.getNodeById(set.id);
    return {
      name: info.name,
      id: set.id,
      properties: proxy.componentPropertyDefinitions,
      variants: proxy.children.map((n) => ({
        id: n.id,
        properties: variantValues(saved, set.id, saved.getNode(n.id)),
      })),
    };
  });
  // 実アプリにフォントがなくても保存済み字形を描けることを確認する。
  const badgeSet = savedSets.find((set) => set.name === 'Badge');
  const savedBadgeGlyphs = (badgeSet?.variants ?? []).map((variant) => {
    const text = walkNodes(saved, saved.getNode(variant.id)).find(
      (node) => node.type === 'TEXT',
    );
    if (
      !text?.derivedTextGlyphs.length ||
      text.derivedTextGlyphs.some((glyph) => !glyph.commandsBlob?.length)
    )
      throw new Error(
        'Badgeの保存字形がありません。代替フォントによる位置ずれを防げません。',
      );
    const shaped = engine.paragraph(text);
    const baseline = shaped.getLineMetrics()[0]?.baseline;
    shaped.delete();
    if (
      !Number.isFinite(baseline) ||
      text.derivedTextGlyphs.some(
        (glyph) => Math.abs(glyph.y - baseline) > 0.01,
      )
    )
      throw new Error('Badgeの保存字形とフォントの基準線が一致しません。');
    return {
      variant: variant.properties,
      glyphCount: text.derivedTextGlyphs.length,
      baseline,
    };
  });
  const tests = await verifyInstances({
    root,
    project,
    captures,
    engine,
    graph: saved,
    sets: savedSets,
  });
  const behavior = await verifyBehavior({ root, project });
  const output = join(root, 'docs/designs/openpencil/library');
  await mkdir(output, { recursive: true });
  const libraryPath = join(output, 'scenario-manager-ui.fig');
  await copyFile(candidate, libraryPath);
  const report = {
    schemaVersion: 1,
    status: 'verified-component-library',
    contractSha256: manifest.contractSha256,
    compatibilitySha256: manifest.compatibilitySha256,
    fig: relative(root, libraryPath).replaceAll('\\', '/'),
    figSha256: sha256(await readFile(libraryPath)),
    librarySourceSha256: sha256(
      await readFile(new URL('./library.mjs', import.meta.url)),
    ),
    renderer: 'chromium-from-saved-layers',
    nativeRendererDiagnostic: true,
    thresholds: project.comparison,
    fontSha256: engine.font.sha256,
    behaviorAdditionsSourceSha256: sha256(
      await readFile(new URL('./behavior-additions.mjs', import.meta.url)),
    ),
    behaviorSourceSha256: sha256(
      await readFile(new URL('./behavior.mjs', import.meta.url)),
    ),
    sets: savedSets,
    savedBadgeGlyphs,
    behavior,
    tests,
  };
  // 公開先はリポジトリ内のローカルカタログ。外部サービスには送信しない。
  let previousRevisionId;
  try {
    const entries = JSON.parse(
      await readFile(join(output, 'catalog/libraries.json'), 'utf8'),
    );
    previousRevisionId = entries.find(
      (entry) => entry.libraryId === 'scenario-manager-ui',
    )?.latestRevisionId;
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  const catalog = runCli([
    'libraries',
    'publish',
    libraryPath,
    '--root',
    join(output, 'catalog'),
    '--id',
    'scenario-manager-ui',
    '--name',
    'Scenario Manager UI',
    '--description',
    `PandaCSS・既存UIと照合した${project.components.map((component) => component.name).join(' / ')}`,
    ...(previousRevisionId ? ['--previous', previousRevisionId] : []),
    '--json',
  ]);
  await writeFile(join(output, 'publication.json'), catalog);
  report.publicationSha256 = sha256(catalog);
  report.catalogIndexSha256 = sha256(
    await readFile(join(output, 'catalog/libraries.json')),
  );
  await writeFile(join(output, 'manifest.json'), stableJson(report));
  process.stdout.write(
    `ライブラリを作成しました: ${savedSets.map((s) => `${s.name} ${s.variants.length}`).join(', ')} / インスタンス検証 ${tests.length}件\n`,
  );
};

const verifyInstances = async ({
  root,
  project,
  captures,
  engine,
  graph,
  sets,
}) => {
  const rootRequire = createRequire(join(root, 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= join(
    rootRequire('node:os').homedir(),
    'AppData/Local/ms-playwright',
  );
  const { chromium } = rootRequire('playwright'),
    browser = await chromium.launch();
  const results = [],
    figma = new engine.core.FigmaAPI(graph),
    output = join(root, 'tools/openpencil/captures/library');
  await mkdir(output, { recursive: true });
  // 元部品の全ページを毎回再計算せず、使い捨てインスタンスだけを専用ページで検証する。
  figma.currentPage = figma.createPage();
  figma.currentPage.name = 'Verification';
  try {
    const page = await browser.newPage();
    await prepareWebPage(page, engine, project.storybookUrl);
    // 編集入口のExamplesも、保存済み実INSTANCEを既定状態の元PNGと照合する。
    const examples = figma.root.children.find(
      (node) => node.name === 'Examples',
    );
    if (!examples) throw new Error('Examplesページがありません。');
    const verification = figma.currentPage;
    figma.currentPage = examples;
    for (const component of project.components) {
      const instance = examples?.children.find(
        (node) =>
          node.type === 'INSTANCE' &&
          node.mainComponent?.parent?.name === component.name,
      );
      if (!instance)
        throw new Error(`Examplesの部品がありません: ${component.name}`);
      const properties = Object.fromEntries(
        Object.entries(instance.componentProperties)
          .filter(([, property]) => property.type === 'VARIANT')
          .map(([name, property]) => [name, property.value]),
      );
      const sample = component.captures.find((item) =>
        sameProperties(item.designProperties, properties),
      );
      if (!sample)
        throw new Error(`Examplesの既定値が未登録です: ${component.name}`);
      const source = captures.captures.find(
        (item) =>
          item.key.startsWith(`${component.name}/${sample.id}/`) &&
          item.width === Math.ceil(instance.width) &&
          item.height === Math.ceil(instance.height),
      );
      if (!source)
        throw new Error(
          `Examplesと同寸法の実装採取がありません: ${component.name}`,
        );
      await engine.renderer.prepareForExport(graph, examples.id, [instance.id]);
      const path = join(output, `${component.name}-example.png`);
      await renderWebModel(page, engine.webModel(graph, instance.id), path);
      const difference = imageDifference(
        PNG.sync.read(await readFile(repoPath(root, source.png))),
        PNG.sync.read(await readFile(path)),
        project.comparison,
      );
      if (!difference.passed)
        throw new Error(`Examplesの表示が一致しません: ${component.name}`);
      results.push({
        key: `${component.name}/example`,
        referenceKey: source.key,
        passed: true,
        ratio: difference.ratio,
        reportedVariants: properties,
      });
    }
    figma.currentPage = verification;
    for (const component of project.components) {
      const set = sets.find((s) => s.name === component.name);
      for (const [name, definition] of Object.entries(set.properties)) {
        if (
          definition.type === 'VARIANT' &&
          definition.defaultValue !== set.variants[0].properties[name]
        )
          throw new Error(
            `初期部品とプロパティの表示値が一致しません: ${component.name}/${name}`,
          );
      }
      for (const sample of component.captures) {
        const master = set.variants.find((v) =>
          sameProperties(v.properties, sample.designProperties),
        );
        if (!master)
          throw new Error(
            `未定義のバリアントです: ${component.name}/${sample.id}`,
          );
        for (const viewport of Object.keys(project.viewports)) {
          const key = `${component.name}/${sample.id}/${viewport}`,
            source = captures.captures.find((c) => c.key === key);
          const instance = figma
            .getNodeById(set.variants[0].id)
            .createInstance();
          instance.setProperties(sample.designProperties);
          const reportedVariants = Object.fromEntries(
            Object.entries(instance.componentProperties)
              .filter(([, property]) => property.type === 'VARIANT')
              .map(([name, property]) => [name, property.value]),
          );
          if (!sameProperties(reportedVariants, sample.designProperties))
            throw new Error(`バリアントのAPI報告値が一致しません: ${key}`);
          instance.x = 0;
          instance.y = 0;
          if (
            instance.type !== 'INSTANCE' ||
            instance.mainComponent?.id !== master.id
          )
            throw new Error('部品への参照が切れています。');
          // 同寸法へのresizeでもSVGの小数座標が丸められるため、不要なresizeは行わない。
          if (
            component.name !== 'Button' &&
            component.sizing !== 'hug' &&
            (instance.width !== source.width ||
              instance.height !== source.height)
          )
            instance.resize(source.width, source.height);
          await engine.renderer.prepareForExport(graph, figma.currentPageId, [
            instance.id,
          ]);
          const path = join(
            output,
            `${component.name}-${sample.id}-${viewport}.png`,
          );
          await renderWebModel(page, engine.webModel(graph, instance.id), path);
          const expected = PNG.sync.read(
              await readFile(repoPath(root, source.png)),
            ),
            actual = PNG.sync.read(await readFile(path));
          const difference = imageDifference(
            expected,
            actual,
            project.comparison,
          );
          results.push({
            key,
            passed: difference.passed,
            ratio: difference.ratio,
            width: actual.width,
            height: actual.height,
            mainComponentId: master.id,
            reportedVariants,
          });
          if (!difference.passed)
            throw new Error(
              `再利用インスタンスの表示が一致しません: ${key} ${(difference.ratio * 100).toFixed(3)}%`,
            );
          instance.remove();
        }
      }
    }
    // 文字プロパティの変更が画像・レイヤー名の変更で代用されていないことを確認する。
    for (const componentName of ['Button', 'Select', 'Badge'].filter((name) =>
      sets.some((set) => set.name === name),
    )) {
      const set = sets.find((s) => s.name === componentName),
        master = set.variants[0];
      const instance = figma.getNodeById(master.id).createInstance();
      instance.name = `${componentName} text override probe`;
      const property = Object.keys(set.properties).find((key) =>
        key.startsWith(componentName === 'Select' ? 'Value#' : 'Label#'),
      );
      if (!property) throw new Error('文字プロパティが公開されていません。');
      const checks = [];
      const states =
        componentName === 'Badge' ? ['true', 'false'] : [undefined];
      for (const showDot of states) {
        if (showDot !== undefined) instance.setProperties({ showDot });
        const widths = [];
        for (const label of [
          '保存',
          '並列で追加した部品の長い日本語ラベル',
          '保存',
        ]) {
          instance.setProperties({ [property]: label });
          await engine.renderer.prepareForExport(graph, figma.currentPageId, [
            instance.id,
          ]);
          const raw = graph.getNode(instance.id);
          const text = walkNodes(graph, raw).find(
            (node) => node.type === 'TEXT',
          );
          if (text?.text !== label)
            throw new Error('文字プロパティが反映されていません。');
          if (componentName !== 'Select') {
            const children = graph
              .getChildren(instance.id)
              .filter(
                (node) => node.visible && node.layoutPositioning !== 'ABSOLUTE',
              );
            const content =
              children.reduce((sum, node) => sum + node.width, 0) +
              Math.max(0, children.length - 1) * raw.itemSpacing +
              raw.paddingLeft +
              raw.paddingRight;
            if (Math.abs(instance.width - content) >= 0.01)
              throw new Error(
                `文字変更後のHUG幅が一致しません: ${componentName}`,
              );
          }
          const proof = join(output, `${componentName}-text-override.fig`);
          const width = instance.width;
          await engine.save(graph, proof);
          const reloaded = await engine.readFig(proof);
          const savedInstance = [...reloaded.nodes.values()].find(
            (node) => node.type === 'INSTANCE' && node.name === instance.name,
          );
          const restored = savedInstance
            ? new engine.core.FigmaAPI(reloaded).getNodeById(savedInstance.id)
            : null;
          if (
            restored?.type !== 'INSTANCE' ||
            restored.width !== width ||
            restored.componentProperties[property]?.value !== label ||
            restored.mainComponent?.parent?.name !== componentName ||
            restored.mainComponent?.name !== instance.mainComponent?.name ||
            !walkNodes(reloaded, savedInstance).some(
              (node) => node.type === 'TEXT' && node.text === label,
            )
          )
            throw new Error(
              `保存後に文字・幅・参照が変わりました: ${componentName}`,
            );
          if (showDot !== undefined) {
            if (
              restored.componentProperties.showDot.value !== showDot ||
              walkNodes(reloaded, reloaded.getNode(restored.id)).filter(
                (node) => node.name === 'Dot',
              ).length !== (showDot === 'true' ? 1 : 0)
            )
              throw new Error('Badgeのdot切替が保存後に一致しません。');
          }
          widths.push(width);
          checks.push({ label, showDot, width, roundtrip: true });
        }
        if (
          componentName !== 'Select' &&
          (widths[0] !== widths[2] || widths[1] <= widths[0])
        )
          throw new Error(`長文・短文の幅追従が一致しません: ${componentName}`);
      }
      results.push({
        key: `${componentName}/text-override`,
        passed: true,
        checks,
      });
      instance.remove();
    }
    return results;
  } finally {
    await browser.close();
  }
};

export const checkLibrary = async ({ root, generated }) => {
  const project = JSON.parse(
    await readFile(join(root, 'docs/designs/openpencil/project.json'), 'utf8'),
  );
  const report = JSON.parse(
    await readFile(
      join(root, 'docs/designs/openpencil/library/manifest.json'),
      'utf8',
    ),
  );
  const manifest = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  if (
    report.contractSha256 !== manifest.contractSha256 ||
    report.figSha256 !== sha256(await readFile(repoPath(root, report.fig))) ||
    report.librarySourceSha256 !==
      sha256(await readFile(new URL('./library.mjs', import.meta.url))) ||
    report.behaviorAdditionsSourceSha256 !==
      sha256(
        await readFile(new URL('./behavior-additions.mjs', import.meta.url)),
      ) ||
    report.behaviorSourceSha256 !==
      sha256(await readFile(new URL('./behavior.mjs', import.meta.url))) ||
    report.publicationSha256 !==
      sha256(
        await readFile(
          join(root, 'docs/designs/openpencil/library/publication.json'),
        ),
      ) ||
    report.catalogIndexSha256 !==
      sha256(
        await readFile(
          join(root, 'docs/designs/openpencil/library/catalog/libraries.json'),
        ),
      ) ||
    JSON.stringify(report.behavior?.map((test) => test.key).sort()) !==
      JSON.stringify(expectedBehaviorKeys(project)) ||
    report.behavior.some((test) => !test.passed) ||
    report.tests.length !==
      project.components.reduce(
        (sum, component) => sum + component.captures.length,
        0,
      ) *
        Object.keys(project.viewports).length +
        project.components.filter((component) =>
          ['Button', 'Select', 'Badge'].includes(component.name),
        ).length +
        project.components.length ||
    report.tests.some((test) => !test.passed)
  )
    throw new Error(
      'ライブラリが古いか改変されています。design:library を実行してください。',
    );
  process.stdout.write(
    `部品ライブラリを検証しました: ${report.tests.length}件 / ${report.figSha256}\n`,
  );
};
