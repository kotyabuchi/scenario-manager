import './windows-runtime.mjs';

import { calibrateBadge } from './badge-layout.mjs';
import { repoPath, sha256 } from './lib.mjs';
import { assertTokenImport, portableTokenPath } from './validation.mjs';

import { readFile, writeFile } from 'node:fs/promises';

const core = await import('@open-pencil/core');
const {
  resolvedPaintBindings,
  resolvedNumericBindings,
  resolvedValueBindings,
} = await import('@open-pencil/scene-graph');
const { parse } = await import('valibot');
const { readHTMLDocument } = await import(
  '@open-pencil/core/io/formats/html/import'
);
const { drawRegionToImage, computeContentBounds } = await import(
  './node_modules/@open-pencil/core/dist/io/formats/raster/render.js'
);
const { SkiaRenderer } = await import('@open-pencil/core/canvas');

export const walkNodes = (graph, root) => [
  root,
  ...root.childIds.flatMap((id) => walkNodes(graph, graph.getNode(id))),
];

/** CLI/MCPと同じ公式ツールを使い、戻り値中のエラーも失敗にする。 */
export const callNativeTool = async (figma, name, args) => {
  const tool = core.ALL_TOOLS.find((item) => item.name === name);
  if (!tool) throw new Error(`公式ツールがありません: ${name}`);
  const result = await tool.execute(figma, parse(tool.input, args));
  if (result?.error || result?.isError)
    throw new Error(`${name}: ${result.error ?? '失敗'}`);
  return result;
};

export const createNativeEngine = async ({
  root,
  project,
  contract,
  manifest,
}) => {
  const font = JSON.parse(
    await readFile(repoPath(root, 'docs/designs/openpencil/font.json'), 'utf8'),
  );
  if (font.family !== project.fontFamily)
    throw new Error('契約のフォントと固定フォントが一致しません。');
  const fontBytes = await readFile(repoPath(root, font.file));
  if (sha256(fontBytes) !== font.sha256)
    throw new Error(
      '固定フォントが未取得か改変されています。pnpm design:fonts を実行してください。',
    );
  const ck = await core.initCanvasKit();
  const renderer = new SkiaRenderer(ck, ck.MakeSurface(1, 1));
  await renderer.loadFonts();
  const data = fontBytes.buffer.slice(
    fontBytes.byteOffset,
    fontBytes.byteOffset + fontBytes.byteLength,
  );
  for (const weight of [400, 500, 600, 700])
    core.fontManager.markLoaded(
      font.family,
      core.weightToStyle(weight),
      data,
      'registered',
    );
  const tokenInput = JSON.parse(
    await readFile(
      repoPath(root, 'docs/designs/openpencil/generated/import-tokens.json'),
      'utf8',
    ),
  );

  const importTokens = async (graph) => {
    const result = await callNativeTool(
      new core.FigmaAPI(graph),
      'import_design_tokens',
      tokenInput,
    );
    assertTokenImport(result, manifest.portableTokenCount);
    return result;
  };
  const readFig = async (path) => {
    const bytes = await readFile(path);
    return core.parseFigFile(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      { populate: 'all' },
    );
  };
  const paragraph = (node) =>
    renderer.buildParagraph(node, undefined, { halfLeading: true });
  const bind = async (graph, node, field, name) => {
    const source = contract.tokens.find((token) => token.name === name);
    if (!source) throw new Error(`契約にないトークン: ${name}`);
    const variableName = portableTokenPath(source.path).join('/');
    const variable = [...graph.variables.values()].find(
      (item) => item.name === variableName,
    );
    if (!variable) throw new Error(`取り込まれていない変数: ${variableName}`);
    if (field === 'fills/0/color' && node.fills.length === 0)
      graph.updateNode(node.id, {
        fills: [
          {
            type: 'SOLID',
            color: { r: 0, g: 0, b: 0, a: 0 },
            opacity: 1,
            visible: true,
            blendMode: 'NORMAL',
          },
        ],
      });
    await callNativeTool(new core.FigmaAPI(graph), 'bind_variable', {
      node_id: node.id,
      field,
      variable_id: variable.id,
    });
    if (field === 'opacity')
      graph.updateNode(node.id, {
        variableBindingScales: { ...node.variableBindingScales, opacity: 0.01 },
        variableAssignmentScales: {
          ...node.variableAssignmentScales,
          opacity: 0.01,
        },
      });
  };

  /** DOMの行高ではなく、実際のベースラインと文字範囲から光学補正を導出する。 */
  const calibrate = async ({ html, snapshot, component, sample, key }) => {
    const { graph } = await readHTMLDocument(html, { pageName: key });
    const figma = new core.FigmaAPI(graph);
    const imported = figma.currentPage.children[0];
    if (!imported) throw new Error(`取り込み結果が空です: ${key}`);
    const tokenReport = await importTokens(graph);
    const rootNode = graph.getNode(imported.id);
    const svgFrames = walkNodes(graph, rootNode).filter(
      (node) => node.name === 'svg' && node.type === 'FRAME',
    );
    if (svgFrames.length !== (snapshot.svgs?.length ?? 0))
      throw new Error(`SVGの対応がありません: ${key}`);
    for (let i = 0; i < svgFrames.length; i++) {
      const old = svgFrames[i],
        asset = snapshot.svgs[i],
        parent = graph.getNode(old.parentId),
        index = parent.childIds.indexOf(old.id);
      const vector = figma.createNodeFromSvg(asset.xml);
      graph.reparentNode(vector.id, parent.id);
      graph.reorderChild(vector.id, parent.id, index);
      graph.updateNode(vector.id, {
        fills: [],
        strokes: [],
        effects: [],
        name: component.name === 'Button' ? 'Spinner' : 'Icon',
        layoutGrow: old.layoutGrow,
        layoutAlignSelf: old.layoutAlignSelf,
        width: asset.width,
        height: asset.height,
        x: old.x,
        y: old.y,
      });
      graph.deleteNode(old.id);
      const token = ['Button', 'IconButton'].includes(component.name)
        ? sample.textToken
        : component.name === 'Select'
          ? 'colors.icon.muted'
          : asset.checked
            ? 'colors.primary.text'
            : 'colors.menu.itemText';
      if (token)
        for (const child of walkNodes(graph, graph.getNode(vector.id)))
          if (child.type === 'VECTOR' && child.fills.length)
            await bind(graph, child, 'fills/0/color', token);
    }
    const nativeText = walkNodes(graph, rootNode).filter(
      (node) => node.type === 'TEXT',
    );
    const sourceText = snapshot.metrics.filter((item) => item.text?.trim());
    if (nativeText.length !== sourceText.length)
      throw new Error(`文字レイヤー数が一致しません: ${key}`);
    const corrections = [];
    for (let i = 0; i < nativeText.length; i++) {
      const node = nativeText[i],
        metric = sourceText[i];
      if (node.text !== metric.text || metric.baseline === null)
        throw new Error(`文字の対応または基準線が不明です: ${key}`);
      const wrapper = graph.getNode(node.parentId);
      graph.updateNode(node.id, {
        textAlignHorizontal: 'LEFT',
        leadingTrim: metric.trim === 'trim-both' ? 'CAP_HEIGHT' : 'NONE',
        textAutoResize: 'WIDTH_AND_HEIGHT',
        layoutGrow: 0,
        layoutAlignSelf: 'AUTO',
        layoutPositioning: 'AUTO',
        fontFeatures: [{ tag: 'KERN', enabled: metric.fontKerning !== 'none' }],
        textPicture: null,
        derivedTextGlyphs: [],
        textPathData: null,
        textPathBox: null,
      });
      let shaped = paragraph(node),
        intrinsic = shaped.getLongestLine();
      if (Math.abs(intrinsic - metric.textWidth) > 0.1) {
        shaped.delete();
        const features = [{ tag: 'KERN', enabled: false }];
        graph.updateNode(node.id, { fontFeatures: features });
        shaped = paragraph(node);
        intrinsic = shaped.getLongestLine();
        if (Math.abs(intrinsic - metric.textWidth) > 0.1)
          throw new Error(`文字送り幅が一致しません: ${key}/${node.text}`);
      }
      if (component.name === 'SelectMenu') {
        graph.updateNode(node.id, {
          width: Math.ceil(intrinsic),
          minWidth: Math.ceil(intrinsic),
        });
        graph.updateNode(wrapper.id, { minWidth: Math.ceil(intrinsic) });
      }
      const nativeHeight = Math.ceil(shaped.getHeight()),
        nativeBaseline = shaped.getLineMetrics()[0]?.baseline;
      shaped.delete();
      if (!Number.isFinite(nativeBaseline))
        throw new Error('文字の基準線を解決できません。');
      const offset =
        metric.y +
        (metric.height - nativeHeight) / 2 +
        nativeBaseline -
        metric.baseline;
      const isValue = metric.part === 'value-text';
      graph.updateNode(wrapper.id, {
        name: isValue
          ? 'Value'
          : metric.trim === 'trim-both'
            ? 'Label'
            : wrapper.name,
        layoutMode: 'HORIZONTAL',
        primaryAxisAlign: 'MIN',
        counterAxisAlign: 'CENTER',
        primaryAxisSizing: isValue ? 'FIXED' : 'HUG',
        counterAxisSizing: 'FIXED',
        layoutGrow: isValue ? 1 : 0,
        height: metric.height,
        paddingTop: Math.max(0, -offset * 2),
        paddingBottom: Math.max(0, offset * 2),
        paddingLeft: 0,
        paddingRight: 0,
        clipsContent: isValue,
      });
      graph.updateNode(node.id, {
        name: isValue
          ? 'Value text'
          : metric.trim === 'trim-both'
            ? 'Label text'
            : node.name,
        height: nativeHeight,
        layoutGrow: isValue ? 1 : 0,
        textAutoResize: isValue ? 'NONE' : 'WIDTH_AND_HEIGHT',
        textTruncation: isValue ? 'ENDING' : 'DISABLED',
        maxLines: isValue ? 1 : null,
      });
      corrections.push({
        nodeId: node.id,
        text: node.text,
        sourceBaseline: metric.baseline,
        textWidth: metric.textWidth,
        nativeBaseline,
        nativeHeight,
        opticalPadding: offset * 2,
      });
    }
    const rootMetric = snapshot.metrics[0];
    graph.updateNode(rootNode.id, {
      name: key,
      itemSpacing: Number.parseFloat(rootMetric.gap) || 0,
      opacity: rootMetric.opacity,
      strokesIncludedInLayout: false,
      paddingLeft:
        (rootMetric.paddingLeft ?? rootNode.paddingLeft) +
        (rootMetric.borderLeft ?? 0),
      paddingRight:
        (rootMetric.paddingRight ?? rootNode.paddingRight) +
        (rootMetric.borderRight ?? 0),
      paddingTop:
        (rootMetric.paddingTop ?? rootNode.paddingTop) +
        (rootMetric.borderTop ?? 0),
      paddingBottom:
        (rootMetric.paddingBottom ?? rootNode.paddingBottom) +
        (rootMetric.borderBottom ?? 0),
      primaryAxisSizing:
        component.name === 'Button' || component.sizing === 'hug'
          ? 'HUG'
          : 'FIXED',
      counterAxisSizing: 'FIXED',
      width: Math.ceil(snapshot.width),
      height: snapshot.height,
    });
    if (component.name === 'SelectMenu')
      for (const child of graph.getChildren(rootNode.id))
        graph.updateNode(child.id, {
          layoutAlignSelf: 'STRETCH',
          primaryAxisSizing: 'FIXED',
          width:
            Math.ceil(snapshot.width) -
            rootNode.paddingLeft -
            rootNode.paddingRight,
        });
    const nativeComponent = figma.createComponentFromNode(
      figma.getNodeById(rootNode.id),
    );
    nativeComponent.setPluginData(
      'scenario-manager-rendering',
      JSON.stringify({
        componentName: component.name,
        composite: snapshot.composite ?? false,
        rasterPaddingRight:
          component.name === 'Button'
            ? Math.ceil(snapshot.width) - Math.round(snapshot.width)
            : 0,
      }),
    );
    for (const [field, name] of Object.entries(sample.bindings))
      await bind(graph, graph.getNode(nativeComponent.id), field, name);
    if (sample.textToken)
      for (const text of nativeText)
        await bind(graph, text, 'fills/0/color', sample.textToken);
    renderer.invalidateAllPictures();
    await renderer.prepareForExport(graph, figma.currentPageId, [
      nativeComponent.id,
    ]);
    if (component.name === 'SelectMenu' && snapshot.svgs.length) {
      const assets = snapshot.metrics.filter((metric) => metric.tag === 'svg');
      const icons = walkNodes(graph, graph.getNode(nativeComponent.id)).filter(
        (node) => node.name === 'Icon',
      );
      if (assets.length !== icons.length)
        throw new Error('アイコンの実測位置が対応しません。');
      for (const [index, icon] of icons.entries()) {
        const position = graph.getAbsolutePosition(icon.id);
        const origin = graph.getAbsolutePosition(nativeComponent.id);
        const parent = graph.getNode(icon.parentId);
        if (
          parent.layoutMode !== 'VERTICAL' ||
          parent.primaryAxisAlign !== 'MIN'
        )
          throw new Error('インラインSVGの親レイアウトが変わりました。');
        graph.updateNode(parent.id, {
          paddingTop:
            parent.paddingTop + assets[index].y - (position.y - origin.y),
        });
      }
      await renderer.prepareForExport(graph, figma.currentPageId, [
        nativeComponent.id,
      ]);
    }
    if (component.name === 'Button') {
      const node = graph.getNode(nativeComponent.id),
        horizontal = node.width - Math.round(snapshot.width);
      if (horizontal) {
        graph.updateNode(node.id, {
          paddingRight: node.paddingRight - horizontal,
        });
        await renderer.prepareForExport(graph, figma.currentPageId, [node.id]);
      }
    }
    if (component.name === 'Badge')
      corrections.push({
        badge: await calibrateBadge({
          engine: { bind, renderer },
          graph,
          rootId: nativeComponent.id,
          snapshot,
          sample,
        }),
      });
    return { graph, rootId: nativeComponent.id, tokenReport, corrections };
  };

  // 異なる文書はノードIDを再利用する。picture破棄だけではVECTORの形状キャッシュが残る。
  const resetDrawingCaches = (graph) => {
    for (const node of graph.nodes.values())
      if (node.type === 'VECTOR') renderer.invalidateVectorPath(node.id);
    renderer.invalidateAllPictures();
  };
  const save = async (graph, path) => {
    resetDrawingCaches(graph);
    await writeFile(path, await core.exportFigFile(graph, ck, renderer));
  };
  const renderNative = async (graph, rootId, path) => {
    const node = graph.getNode(rootId);
    let ancestor = node;
    while (ancestor && ancestor.type !== 'CANVAS')
      ancestor = graph.getNode(ancestor.parentId);
    if (!ancestor) throw new Error('書き出すページを解決できません。');
    const pageId = ancestor.id;
    resetDrawingCaches(graph);
    await renderer.prepareForExport(graph, pageId, [rootId]);
    const pos = graph.getAbsolutePosition(rootId);
    const rendering = JSON.parse(
      new core.FigmaAPI(graph)
        .getNodeById(rootId)
        .getPluginData('scenario-manager-rendering') || '{}',
    );
    renderer.pageColor = { r: 1, g: 1, b: 1, a: 1 };
    const bytes = drawRegionToImage(
      ck,
      renderer,
      graph,
      pageId,
      {
        minX: pos.x,
        minY: pos.y,
        maxX:
          pos.x + Math.ceil(node.width) + (rendering.rasterPaddingRight ?? 0),
        maxY: pos.y + Math.ceil(node.height),
      },
      1,
    );
    if (!bytes) throw new Error('ネイティブ画像を書き出せません。');
    await writeFile(path, bytes);
  };

  /** 同じ保存レイヤーをChromiumで照合する。CanvasKitの実描画結果は別に保持する。 */
  const webModel = (graph, rootId) => {
    graph.applyDerivedLayoutDuring(() => {
      for (const node of walkNodes(graph, graph.getNode(rootId))) {
        const changes = {
          ...resolvedPaintBindings(graph, node),
          ...resolvedNumericBindings(graph, node),
          ...resolvedValueBindings(graph, node),
        };
        if (Object.keys(changes).length) graph.updateNode(node.id, changes);
      }
    });
    const node = graph.getNode(rootId),
      figma = new core.FigmaAPI(graph),
      pos = graph.getAbsolutePosition(rootId);
    const bounds = computeContentBounds(graph, [rootId]);
    const rendering = JSON.parse(
      figma.getNodeById(rootId).getPluginData('scenario-manager-rendering') ||
        (node.componentId
          ? figma
              .getNodeById(node.componentId)
              .getPluginData('scenario-manager-rendering')
          : '') ||
        '{}',
    );
    for (const text of walkNodes(graph, node).filter(
      (n) => n.type === 'TEXT',
    )) {
      let ancestor = text;
      while (ancestor && ancestor.id !== node.parentId) {
        if (ancestor.rotation || ancestor.flipX || ancestor.flipY)
          throw new Error('回転・反転した文字は現在の照合対象外です。');
        ancestor = graph.getNode(ancestor.parentId);
      }
    }
    const texts = walkNodes(graph, node)
      .filter((n) => n.type === 'TEXT')
      .map((n) => {
        const shaped = paragraph(n),
          line = shaped.getLineMetrics()[0],
          p = graph.getAbsolutePosition(n.id);
        const paint = n.fills.find(
          (fill) => fill.type === 'SOLID' && fill.visible,
        );
        let opacity = n.opacity,
          parent = graph.getNode(n.parentId);
        while (parent && parent.id !== node.parentId) {
          opacity *= parent.opacity;
          parent = graph.getNode(parent.parentId);
        }
        const result = {
          text: n.text,
          x: p.x - pos.x,
          y: p.y - pos.y,
          baseline: line?.baseline,
          width: n.width,
          height: n.height,
          fontFamily: n.fontFamily,
          fontSize: n.fontSize,
          fontWeight: n.fontWeight,
          lineHeight: n.lineHeight ?? n.fontSize * 1.5,
          letterSpacing: n.letterSpacing,
          kern: n.fontFeatures.find((f) => f.tag === 'KERN')?.enabled ?? true,
          color: paint?.color ?? { r: 0, g: 0, b: 0, a: 1 },
          opacity: opacity * (paint?.opacity ?? 1),
          truncate: n.textTruncation === 'ENDING',
        };
        shaped.delete();
        return result;
      });
    return {
      svg: core.renderNodesToSVG(graph, figma.currentPageId, [rootId], {
        colorSpace: 'display-p3',
      }),
      texts,
      composite:
        JSON.parse(
          figma
            .getNodeById(rootId)
            .getPluginData('scenario-manager-rendering') ||
            (node.componentId
              ? figma
                  .getNodeById(node.componentId)
                  .getPluginData('scenario-manager-rendering')
              : '') ||
            '{}',
        ).composite ?? false,
      insetStroke:
        node.strokes.find(
          (stroke) =>
            stroke.visible && stroke.align === 'INSIDE' && stroke.weight > 0,
        )?.weight ?? 0,
      x: pos.x - bounds.minX,
      y: pos.y - bounds.minY,
      opacity: node.opacity,
      shapeWidth: Math.ceil(node.width),
      shapeHeight: Math.ceil(node.height),
      width: Math.ceil(node.width) + (rendering.rasterPaddingRight ?? 0),
      height: Math.ceil(node.height),
    };
  };
  return {
    core,
    renderer,
    font,
    fontBytes,
    readFig,
    calibrate,
    save,
    renderNative,
    webModel,
    importTokens,
    paragraph,
    bind,
  };
};

export const prepareWebPage = async (page, engine, storybookUrl) => {
  const url = `${storybookUrl}/__openpencil/pinned-font.ttf`;
  await page.route(url, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'font/ttf',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: engine.fontBytes,
    }),
  );
  await page.setContent(
    `<style>@font-face{font-family:'${engine.font.family}';font-weight:100 900;src:url('${url}')}body{margin:0;background:white}svg{display:block}</style>`,
  );
};

export const renderWebModel = async (page, model, path) => {
  await page.setViewportSize({ width: model.width, height: model.height });
  await page.evaluate(async (model) => {
    document.body.innerHTML = '<div data-openpencil-scene></div>';
    const scene = document.body.firstElementChild;
    scene.style.cssText = `position:relative;width:${model.width}px;height:${model.height}px;opacity:${model.opacity}`;
    scene.innerHTML = model.svg;
    const svg = scene.querySelector('svg');
    svg.querySelector(':scope > g')?.removeAttribute('opacity');
    svg.setAttribute(
      'viewBox',
      `${model.x} ${model.y} ${model.width} ${model.height}`,
    );
    svg.setAttribute('width', model.width);
    svg.setAttribute('height', model.height);
    if (model.insetStroke) {
      const shape = svg.querySelector(':scope > g > rect');
      if (!shape) throw new Error('内側線の描画対象がありません。');
      const inset = model.insetStroke / 2;
      shape.setAttribute('x', inset);
      shape.setAttribute('y', inset);
      shape.setAttribute('width', model.shapeWidth - model.insetStroke);
      shape.setAttribute('height', model.shapeHeight - model.insetStroke);
      for (const radius of ['rx', 'ry'])
        if (shape.hasAttribute(radius))
          shape.setAttribute(
            radius,
            Math.max(0, Number(shape.getAttribute(radius)) - inset),
          );
    }
    svg.querySelectorAll('text').forEach((node) => {
      node.remove();
    });
    for (const text of model.texts) {
      const div = document.createElement('div');
      div.textContent = text.text;
      div.style.cssText = `position:absolute;${model.composite ? 'transform:translateZ(0);' : ''}white-space:nowrap;font-family:'${text.fontFamily}';font-size:${text.fontSize}px;font-weight:${text.fontWeight};line-height:${text.lineHeight}px;letter-spacing:${text.letterSpacing}px;left:${text.x}px;top:0;width:${text.width}px;opacity:${model.opacity ? text.opacity / model.opacity : 1};color:rgb(${text.color.r * 255} ${text.color.g * 255} ${text.color.b * 255} / ${text.color.a ?? 1});font-kerning:${text.kern ? 'normal' : 'none'};${text.truncate ? 'overflow:hidden;text-overflow:ellipsis;' : ''}`;
      scene.append(div);
      await document.fonts.ready;
      const marker = document.createElement('i');
      marker.style.cssText =
        'display:inline-block;width:0;height:0;vertical-align:baseline';
      div.append(marker);
      const baseline = marker.getBoundingClientRect().top;
      marker.remove();
      div.style.top = `${text.y + text.baseline - baseline}px`;
    }
    await document.fonts.ready;
  }, model);
  await page.screenshot({ path, animations: 'disabled' });
};
