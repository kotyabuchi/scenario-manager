import { repoPath, sha256, stableJson } from './lib.mjs';
import {
  createNativeEngine,
  prepareWebPage,
  renderWebModel,
} from './native.mjs';

import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, relative } from 'node:path';

const require = createRequire(import.meta.url);
const { PNG } = require('pngjs');
const pixelmatch = (await import('pixelmatch')).default;

/** 比較対象をリサイズせず、許容率はプロジェクトの固定値を使う。 */
export const imageDifference = (reference, actual, settings) => {
  if (reference.width !== actual.width || reference.height !== actual.height)
    throw new Error(
      '画像寸法が一致しません。リサイズして比較することは禁止です。',
    );
  const diff = new PNG({ width: actual.width, height: actual.height });
  const differentPixels = pixelmatch(
    reference.data,
    actual.data,
    diff.data,
    actual.width,
    actual.height,
    { threshold: settings.pixelThreshold, includeAA: true },
  );
  const ratio = differentPixels / (actual.width * actual.height);
  return {
    diff,
    differentPixels,
    ratio,
    passed: ratio <= settings.maxDifferentPixelRatio,
  };
};

const writeJson = async (path, value) => writeFile(path, stableJson(value));

/** Storybookを唯一の部品レンダラーとし、実部品から画像とHTMLを採取する。 */
export const capture = async ({
  root,
  project,
  generated,
  args = [],
  outputDirectory,
}) => {
  if (!args.length && !outputDirectory) {
    const { captureParallel } = await import('./parallel-capture.mjs');
    return captureParallel({ root, project, generated });
  }
  const filter = args[0] === '--only' ? args[1] : null;
  if (args.length && !filter)
    throw new Error(
      '部分採取は --only <captureKeyの部分文字列> で指定してください。',
    );
  const rootRequire = createRequire(join(root, 'package.json'));
  // ブラウザーは既存Playwrightの固定リビジョンを使用する。
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= join(
    rootRequire('node:os').homedir(),
    'AppData/Local/ms-playwright',
  );
  const { chromium } = rootRequire('playwright');
  const manifest = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  const output = outputDirectory ?? join(root, 'tools/openpencil/captures');
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const captures = [];
  const contract = JSON.parse(
    await readFile(join(generated, 'panda.contract.json'), 'utf8'),
  );
  const engine = await createNativeEngine({
    root,
    project,
    contract,
    manifest,
  });
  const webPage = await browser.newPage();
  await prepareWebPage(webPage, engine, project.storybookUrl);
  try {
    const context = await browser.newContext({
      locale: project.locale,
      timezoneId: project.timezone,
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'reduce',
    });
    const indexResponse = await context.request.get(
      `${project.storybookUrl}/index.json`,
    );
    if (!indexResponse.ok())
      throw new Error('Storybook index.jsonを取得できません。');
    const index = await indexResponse.json();
    for (const component of project.components) {
      for (const sample of component.captures) {
        if (!index.entries[sample.storyId])
          throw new Error(`Story IDが存在しません: ${sample.storyId}`);
        for (const [viewportName, viewport] of Object.entries(
          project.viewports,
        )) {
          const key = `${component.name}/${sample.id}/${viewportName}`;
          if (filter && !key.includes(filter)) continue;
          const page = await context.newPage();
          await page.setViewportSize(viewport);
          const url = new URL('/iframe.html', project.storybookUrl);
          url.searchParams.set('id', sample.storyId);
          url.searchParams.set('viewMode', 'story');
          url.searchParams.set(
            'args',
            Object.entries(sample.args)
              .map(
                ([name, value]) =>
                  `${name}:${typeof value === 'boolean' ? `!${value}` : value}`,
              )
              .join(';'),
          );
          await page.goto(url.href, { waitUntil: 'domcontentloaded' });
          const trigger = page
            .locator('#storybook-root')
            .locator('button[data-scope="select"][data-part="trigger"]:visible')
            .first();
          if (sample.selectLabels?.length) {
            for (const label of sample.selectLabels) {
              await trigger.click();
              await page
                .getByRole('option', { name: label, exact: true })
                .click();
              await page.keyboard.press('Escape');
            }
          }
          if (sample.selectLabels?.length && !sample.open)
            await trigger.evaluate((element) => element.blur());
          if (sample.open) await trigger.click();
          const target = page
            .locator(
              component.name === 'SelectMenu' ? 'body' : '#storybook-root',
            )
            .locator(`${component.target}:visible`)
            .first();
          await target.waitFor({ state: 'visible' });
          if (component.name === 'Button') {
            const disabled = await target.isDisabled();
            if (
              disabled !== Boolean(sample.args.disabled || sample.args.loading)
            )
              throw new Error(`Storybookの無効状態が一致しません: ${key}`);
          }
          await page.evaluate(async () => {
            await document.fonts.ready;
          });
          await page.addStyleTag({
            content:
              '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}',
          });
          if (sample.state === 'hover') await target.hover();
          const alignment = await target.evaluate((element) => {
            const r = element.getBoundingClientRect(),
              x = Math.round(r.x) - r.x,
              y = Math.round(r.y) - r.y;
            element.style.translate = `${x}px ${y}px`;
            return { x, y, originalX: r.x, originalY: r.y };
          });
          const story = target;
          const name = `${component.name}-${sample.id}-${viewportName}`;
          const pngPath = join(output, `${name}.png`);
          await story.screenshot({ path: pngPath, animations: 'disabled' });
          const snapshot = await story.evaluate((element) => {
            const properties = [
              'display',
              'position',
              'box-sizing',
              'width',
              'height',
              'min-width',
              'max-width',
              'min-height',
              'max-height',
              'flex-direction',
              'flex-wrap',
              'flex-grow',
              'flex-shrink',
              'align-items',
              'justify-content',
              'gap',
              'padding-top',
              'padding-right',
              'padding-bottom',
              'padding-left',
              'margin-top',
              'margin-right',
              'margin-bottom',
              'margin-left',
              'background-color',
              'color',
              'border-top-width',
              'border-right-width',
              'border-bottom-width',
              'border-left-width',
              'border-style',
              'border-color',
              'border-radius',
              'box-shadow',
              'opacity',
              'font-family',
              'font-size',
              'font-weight',
              'line-height',
              'letter-spacing',
              'text-align',
              'white-space',
              'overflow',
            ];
            const clone = element.cloneNode(true);
            const originals = [element, ...element.querySelectorAll('*')];
            const copies = [clone, ...clone.querySelectorAll('*')];
            const metrics = [];
            const rootBounds = element.getBoundingClientRect();
            originals.forEach((original, index) => {
              const copy = copies[index];
              if (!(original instanceof Element) || !(copy instanceof Element))
                return;
              const styles = getComputedStyle(original);
              const bounds = original.getBoundingClientRect();
              if (
                styles.display === 'none' ||
                ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(original.tagName)
              ) {
                copy.remove();
                return;
              }
              copy.setAttribute(
                'style',
                properties
                  .map(
                    (property) =>
                      `${property}:${styles.getPropertyValue(property)}`,
                  )
                  .join(';'),
              );
              copy.removeAttribute('class');
              let baseline = null,
                textWidth = null;
              const text =
                original.children.length === 0 ? original.textContent : null;
              if (text?.trim() && original instanceof HTMLElement) {
                const range = document.createRange();
                range.selectNodeContents(original);
                textWidth = range.getBoundingClientRect().width;
                const marker = document.createElement('i');
                marker.style.cssText =
                  'display:inline-block;width:0;height:0;vertical-align:baseline';
                original.append(marker);
                baseline = marker.getBoundingClientRect().top - rootBounds.y;
                marker.remove();
              }
              metrics.push({
                index,
                x: bounds.x - rootBounds.x,
                y: bounds.y - rootBounds.y,
                baseline,
                textWidth,
                trim: styles.getPropertyValue('text-box-trim'),
                fontKerning: styles.fontKerning,
                gap: styles.gap,
                paddingLeft: Number.parseFloat(styles.paddingLeft) || 0,
                paddingRight: Number.parseFloat(styles.paddingRight) || 0,
                paddingTop: Number.parseFloat(styles.paddingTop) || 0,
                paddingBottom: Number.parseFloat(styles.paddingBottom) || 0,
                borderTop: Number.parseFloat(styles.borderTopWidth) || 0,
                borderBottom: Number.parseFloat(styles.borderBottomWidth) || 0,
                opacity: Number(styles.opacity),
                borderLeft: Number.parseFloat(styles.borderLeftWidth) || 0,
                borderRight: Number.parseFloat(styles.borderRightWidth) || 0,
                tag: original.tagName,
                text:
                  original.children.length === 0 ? original.textContent : null,
                part: original.getAttribute('data-part'),
                width: bounds.width,
                height: bounds.height,
                color: styles.color,
                background: styles.backgroundColor,
                font: styles.fontFamily,
              });
            });
            const svgs = [...element.querySelectorAll('svg')]
              .filter((svg) => {
                const r = svg.getBoundingClientRect();
                return r.width > 0 && r.height > 0;
              })
              .map((svg) => {
                const copy = svg.cloneNode(true),
                  originals = [svg, ...svg.querySelectorAll('*')],
                  copies = [copy, ...copy.querySelectorAll('*')];
                originals.forEach((node, index) => {
                  const clone = copies[index],
                    style = getComputedStyle(node);
                  clone.removeAttribute('style');
                  clone.removeAttribute('class');
                  for (const property of [
                    'fill',
                    'stroke',
                    'stroke-width',
                    'stroke-linecap',
                    'stroke-linejoin',
                    'fill-rule',
                    'fill-opacity',
                    'stroke-opacity',
                    'opacity',
                  ])
                    clone.setAttribute(
                      property,
                      style.getPropertyValue(property),
                    );
                });
                const bounds = svg.getBoundingClientRect();
                copy.setAttribute('width', bounds.width);
                copy.setAttribute('height', bounds.height);
                return {
                  xml: copy.outerHTML,
                  width: bounds.width,
                  height: bounds.height,
                  checked:
                    svg
                      .closest('[data-part="item"]')
                      ?.getAttribute('data-state') === 'checked',
                };
              });
            const bounds = element.getBoundingClientRect();
            return {
              composite: (() => {
                let parent = element;
                while (parent) {
                  const style = getComputedStyle(parent);
                  if (
                    style.transform !== 'none' ||
                    style.willChange.includes('transform')
                  )
                    return true;
                  parent = parent.parentElement;
                }
                return false;
              })(),
              html: clone.outerHTML,
              width: bounds.width,
              height: bounds.height,
              metrics,
              svgs,
              fonts: [...document.fonts].map((font) => ({
                family: font.family,
                status: font.status,
              })),
            };
          });
          snapshot.rasterAlignment = alignment;
          const htmlPath = join(output, `${name}.html`);
          const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body style="margin:0">${snapshot.html}</body></html>`;
          await writeFile(htmlPath, html);
          await writeJson(join(output, `${name}.metrics.json`), snapshot);
          const png = await readFile(pngPath);
          const entry = {
            key,
            storyId: sample.storyId,
            args: sample.args,
            state: sample.state,
            viewport,
            contractSha256: manifest.contractSha256,
            png: relative(root, pngPath).replaceAll('\\', '/'),
            pngSha256: sha256(png),
            htmlSha256: sha256(html),
            width: PNG.sync.read(png).width,
            height: PNG.sync.read(png).height,
          };
          captures.push(entry);
          const figPath = join(output, `${name}.fig`);
          const calibrated = await engine.calibrate({
            html,
            snapshot,
            component,
            sample,
            key,
          });
          await engine.save(calibrated.graph, figPath);
          await writeJson(
            join(output, `${name}.token-import.json`),
            calibrated.tokenReport,
          );
          await writeJson(
            join(output, `${name}.corrections.json`),
            calibrated.corrections,
          );
          // 保存後のレイヤーを読み直し、メモリー上だけの修正を合格扱いしない。
          const saved = await engine.readFig(figPath);
          const savedRootId = [...saved.nodes.values()].find(
            (n) => n.type === 'COMPONENT' && n.name === key,
          )?.id;
          if (!savedRootId)
            throw new Error(`保存した部品が見つかりません: ${key}`);
          const nativePng = join(output, `${name}.roundtrip.png`);
          await engine.renderNative(saved, savedRootId, nativePng);
          const webPng = join(output, `${name}.web.png`);
          await renderWebModel(
            webPage,
            engine.webModel(saved, savedRootId),
            webPng,
          );
          const webDifference = imageDifference(
            PNG.sync.read(png),
            PNG.sync.read(await readFile(webPng)),
            project.comparison,
          );
          const nativeDifference = imageDifference(
            PNG.sync.read(png),
            PNG.sync.read(await readFile(nativePng)),
            project.comparison,
          );
          entry.fig = relative(root, figPath).replaceAll('\\\\', '/');
          entry.figSha256 = sha256(await readFile(figPath));
          entry.rootNodeId = savedRootId;
          entry.bindings = sample.bindings;
          entry.status = 'draft';
          entry.roundtrip = {
            renderer: 'canvaskit',
            passed: nativeDifference.passed,
            differentPixels: nativeDifference.differentPixels,
            ratio: nativeDifference.ratio,
          };
          entry.webParity = {
            renderer: 'chromium-from-saved-layers',
            passed: webDifference.passed,
            differentPixels: webDifference.differentPixels,
            ratio: webDifference.ratio,
          };
          await writeFile(
            join(output, `${name}.diff.png`),
            PNG.sync.write(webDifference.diff),
          );
          await writeJson(
            join(output, `${name}.roundtrip.json`),
            entry.roundtrip,
          );
          await writeJson(
            join(output, `${name}.web-parity.json`),
            entry.webParity,
          );
          process.stdout.write(
            `${key}: web ${(webDifference.ratio * 100).toFixed(3)}% / native ${(nativeDifference.ratio * 100).toFixed(3)}%\n`,
          );
          await page.close();
        }
      }
    }
    await writeJson(join(output, 'index.json'), {
      schemaVersion: 1,
      contractSha256: manifest.contractSha256,
      compatibilitySha256: manifest.compatibilitySha256,
      captures,
    });
  } finally {
    await browser.close();
  }
  process.stdout.write(
    `実部品の採取完了: ${captures.length}状態。出力先: tools/openpencil/captures\n`,
  );
  if (captures.some((item) => !item.webParity.passed))
    throw new Error(
      '保存レイヤーと実部品の表示に差があります。ライブラリ化を停止します。',
    );
};

/** 承認した.fig・PNG・部品・ビューポートをハッシュで固定して比較する。 */
export const compare = async ({ root, project, generated, args }) => {
  const [referenceFile] = args;
  if (!referenceFile)
    throw new Error('承認済みreference.jsonのパスを指定してください。');
  const rootRequire = createRequire(join(root, 'package.json'));
  const { z } = rootRequire('zod');
  const schema = z
    .object({
      schemaVersion: z.literal(1),
      renderer: z.literal('chromium-from-saved-layers'),
      status: z.literal('approved'),
      approvalReason: z.string().min(1),
      captureKey: z.string(),
      contractSha256: z.string().length(64),
      compatibilitySha256: z.string().length(64),
      fig: z.string(),
      figSha256: z.string().length(64),
      nodeId: z.string().min(1),
      png: z.string(),
      pngSha256: z.string().length(64),
    })
    .strict();
  const reference = schema.parse(
    JSON.parse(await readFile(repoPath(root, referenceFile), 'utf8')),
  );
  const manifest = JSON.parse(
    await readFile(join(generated, 'manifest.json'), 'utf8'),
  );
  const captures = JSON.parse(
    await readFile(join(root, 'tools/openpencil/captures/index.json'), 'utf8'),
  );
  if (
    reference.compatibilitySha256 !== manifest.compatibilitySha256 ||
    captures.contractSha256 !== manifest.contractSha256
  )
    throw new Error(
      '契約が変わっています。画像を採取し直し、デザインとの差分を確認してください。',
    );
  const actual = captures.captures.find(
    (item) => item.key === reference.captureKey,
  );
  if (!actual) throw new Error(`比較対象がありません: ${reference.captureKey}`);
  const fig = await readFile(repoPath(root, reference.fig));
  const referencePng = await readFile(repoPath(root, reference.png));
  const actualPng = await readFile(repoPath(root, actual.png));
  if (
    sha256(fig) !== reference.figSha256 ||
    sha256(referencePng) !== reference.pngSha256 ||
    sha256(actualPng) !== actual.pngSha256
  )
    throw new Error('承認時または採取時からファイルが変更されています。');
  const result = imageDifference(
    PNG.sync.read(referencePng),
    PNG.sync.read(actualPng),
    project.comparison,
  );
  const output = join(root, 'tools/openpencil/captures/comparison');
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'diff.png'), PNG.sync.write(result.diff));
  await copyFile(repoPath(root, reference.png), join(output, 'reference.png'));
  await copyFile(repoPath(root, actual.png), join(output, 'actual.png'));
  await writeJson(join(output, 'result.json'), {
    captureKey: reference.captureKey,
    contractSha256: manifest.contractSha256,
    referenceSha256: reference.pngSha256,
    actualSha256: actual.pngSha256,
    differentPixels: result.differentPixels,
    ratio: result.ratio,
    settings: project.comparison,
    passed: result.passed,
  });
  process.stdout.write(
    `画像差分: ${(result.ratio * 100).toFixed(3)}% / 上限 ${(project.comparison.maxDifferentPixelRatio * 100).toFixed(3)}%\n`,
  );
  if (!result.passed)
    throw new Error('デザインとの画像差分が許容値を超えています。');
};
