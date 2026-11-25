/** CSSのdot左右marginをHUG wrapperへ変換し、保存後も層別の変数参照を保つ。 */
export const calibrateBadge = async ({
  engine,
  graph,
  rootId,
  snapshot,
  sample,
}) => {
  const root = graph.getNode(rootId);
  const textMetric = snapshot.metrics.find((metric) => metric.text?.trim());
  const dotMetric = snapshot.metrics.find(
    (metric) => metric.text === '' && metric.width > 0 && metric.height > 0,
  );
  if (!textMetric) throw new Error('BadgeのLabel実測がありません。');
  if (sample.args.showDot) {
    if (!dotMetric) throw new Error('BadgeのDot実測がありません。');
    const matches = graph
      .getChildren(rootId)
      .filter(
        (node) =>
          node.type === 'FRAME' &&
          node.childIds.length === 0 &&
          node.fills.length > 0 &&
          node.width === dotMetric.width &&
          node.height === dotMetric.height,
      );
    if (matches.length !== 1)
      throw new Error('Badge Dotを一意に解決できません。');
    const dot = matches[0];
    const index = root.childIds.indexOf(dot.id);
    const marginLeft = dotMetric.x - snapshot.metrics[0].paddingLeft;
    const marginRight =
      textMetric.x -
      (dotMetric.x + dotMetric.width) -
      Number.parseFloat(snapshot.metrics[0].gap);
    if (marginLeft < 0 || marginRight < 0)
      throw new Error('Badge Dot marginが負です。');
    const wrapper = graph.createNode('FRAME', rootId, {
      name: 'Dot margins',
      layoutMode: 'HORIZONTAL',
      primaryAxisSizing: 'HUG',
      counterAxisSizing: 'HUG',
      width: marginLeft + dotMetric.width + marginRight,
      height: dotMetric.height,
      x: dotMetric.x - marginLeft,
      y: dotMetric.y,
      paddingLeft: marginLeft,
      paddingRight: marginRight,
      fills: [],
      strokes: [],
      effects: [],
    });
    graph.reparentNode(dot.id, wrapper.id);
    graph.reorderChild(wrapper.id, rootId, index);
    graph.updateNode(dot.id, { name: 'Dot', x: marginLeft, y: 0 });
    const label = graph
      .getChildren(rootId)
      .find((node) => node.name === 'Label');
    if (!label) throw new Error('Badge Label wrapperがありません。');
    graph.updateNode(label.id, { x: textMetric.x });
    await engine.bind(graph, dot, 'fills/0/color', sample.dotToken);
  } else if (dotMetric) throw new Error('DotなしBadgeにDotが残っています。');
  graph.updateNode(rootId, { primaryAxisSizing: 'HUG', derivedLayout: null });
  await engine.renderer.prepareForExport(graph, graph.pageOf(rootId), [rootId]);
  // HUGの切上げ幅を使用し、実測の小数幅との差を他部品から流用しない。
  return { dot: Boolean(dotMetric), width: root.width, height: root.height };
};
