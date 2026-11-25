import { resolveRecipe } from './matrix.mjs';

import { resolve } from 'node:path';

/** Pandaが実際に解析したcvaを変数宣言の位置で特定する。 */
export const parsedCva = (ctx, root, file, variable) => {
  const path = resolve(root, file);
  const result = ctx.parseFile(path);
  const parsed = result ? JSON.parse(JSON.stringify(result.toJSON())) : null;
  const source = ctx.project.getSourceFile(path);
  const declaration = source?.getVariableDeclaration(variable);
  const line = declaration?.getInitializer()?.getStartLineNumber();
  const matches = parsed?.cva.filter((entry) => entry.box.line === line) ?? [];
  if (!line || matches.length !== 1 || matches[0].data.length !== 1)
    throw new Error(
      `Panda解析のcvaを一意に取得できません: ${file}#${variable} line=${line} candidates=${JSON.stringify(parsed?.cva.map((x) => ({ line: x.box.line, data: x.data.length })))}`,
    );
  return matches[0].data[0];
};

/** Badge自身の対応表とPillの解析済定義から、実装と同じ投影を作る。 */
export const badgeAdapter = (ctx, root) => {
  const file = 'src/components/elements/pill/styles.ts';
  const pill = parsedCva(ctx, root, file, 'pill');
  const dot = parsedCva(ctx, root, file, 'pillDot');
  const badgePath = resolve(root, 'src/components/elements/badge/badge.tsx');
  ctx.parseFile(badgePath);
  const source = ctx.project.getSourceFile(badgePath);
  const initializer = source
    ?.getVariableDeclaration('toneByVariant')
    ?.getInitializer();
  if (!initializer || typeof initializer.getProperties !== 'function')
    throw new Error('BadgeのtoneByVariantがオブジェクト定義ではありません。');
  const tones = Object.fromEntries(
    initializer.getProperties().map((entry) => {
      const value = entry.getInitializer()?.getLiteralValue?.();
      if (typeof value !== 'string')
        throw new Error('Badgeのtone対応が静的文字列ではありません。');
      return [entry.getName(), value];
    }),
  );
  // SyntaxKindの版差に依存せず、PillのJSX自己閉じ要素を構造で探す。
  const elements = source
    .getDescendants()
    .filter(
      (node) =>
        typeof node.getTagNameNode === 'function' &&
        node.getTagNameNode().getText() === 'Pill' &&
        typeof node.getAttribute === 'function',
    );
  if (elements.length !== 1)
    throw new Error('BadgeのPill JSXを一意に取得できません。');
  const baseArgs = { ...pill.defaultVariants };
  for (const name of ['variant', 'shape', 'size']) {
    const value = elements[0]
      .getAttribute(name)
      ?.getInitializer()
      ?.getLiteralValue?.();
    if (typeof value !== 'string')
      throw new Error(`BadgeのPill.${name}が静的文字列ではありません。`);
    baseArgs[name] = value;
  }
  const projected = Object.fromEntries(
    Object.entries(tones).map(([variant, tone]) => [
      variant,
      resolveRecipe(pill, { ...baseArgs, tone }, 'default'),
    ]),
  );
  const dots = Object.fromEntries(
    Object.entries(tones).map(([variant, tone]) => [
      variant,
      resolveRecipe(dot, { tone }, 'default'),
    ]),
  );
  const defaults = Object.fromEntries(
    source
      .getVariableDeclaration('Badge')
      .getInitializer()
      .getParameters()[0]
      .getNameNode()
      .getElements()
      .filter((entry) => ['variant', 'showDot'].includes(entry.getName()))
      .map((entry) => [
        entry.getName(),
        entry.getInitializer()?.getLiteralValue?.(),
      ]),
  );
  if (
    !Object.hasOwn(tones, defaults.variant) ||
    typeof defaults.showDot !== 'boolean'
  )
    throw new Error('Badgeの既定値が静的な対応値ではありません。');
  return {
    recipeDefinition: {
      base: {},
      variants: { variant: projected, showDot: { true: {}, false: {} } },
      defaultVariants: defaults,
    },
    dotDefinition: dots,
    toneByVariant: tones,
    fixedPillProps: baseArgs,
    dependencies: [
      'src/components/elements/badge/badge.tsx',
      'src/components/elements/pill/pill.tsx',
      file,
    ],
  };
};
