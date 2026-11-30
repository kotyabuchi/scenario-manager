import { badgeAdapter } from './badge-adapter.mjs';

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { test } from 'node:test';

const root = resolve(import.meta.dirname, '../..');
const require = createRequire(resolve(root, 'package.json'));
const panda = createRequire(require.resolve('@pandacss/dev'));
const ctx = await panda('@pandacss/node').loadConfigAndCreateContext({
  cwd: root,
});
test('Panda解析のPillとBadgeの対応から14組の定義を得る', () => {
  const adapter = badgeAdapter(ctx, root);
  assert.equal(
    Object.keys(adapter.recipeDefinition.variants.variant).length,
    7,
  );
  assert.deepEqual(adapter.recipeDefinition.defaultVariants, {
    variant: 'neutral',
    showDot: false,
  });
  assert.equal(
    adapter.recipeDefinition.variants.variant.success.bg,
    'primary.100',
  );
  assert.equal(adapter.dotDefinition.success.backgroundColor, 'primary.500');
  assert.equal(
    adapter.recipeDefinition.variants.variant.success.fontSize,
    'xs',
  );
});
test('Badgeのsize・variantの既定値と対応表の変更を再投影する', () => {
  const path = resolve(root, 'src/components/elements/badge/badge.tsx');
  const source = ctx.project.getSourceFile(path);
  const original = source.getFullText();
  try {
    source.replaceWithText(
      original
        .replace("size = 'md'", "size = 'sm'")
        .replace("success: 'green'", "success: 'purple'")
        .replace("variant = 'neutral'", "variant = 'success'"),
    );
    const changed = badgeAdapter(ctx, root);
    assert.equal(
      changed.recipeDefinition.variants.variant.success.fontSize,
      'sm',
    );
    assert.equal(
      changed.recipeDefinition.variants.variant.success.bg,
      'purple.100',
    );
    assert.equal(changed.recipeDefinition.defaultVariants.variant, 'success');
  } finally {
    source.replaceWithText(original);
  }
});
test('Badge JSXのsizeが既定値に対応しない式になったら停止する', () => {
  const path = resolve(root, 'src/components/elements/badge/badge.tsx');
  const source = ctx.project.getSourceFile(path);
  const original = source.getFullText();
  try {
    source.replaceWithText(original.replace('size={size}', 'size={getSize()}'));
    assert.throws(() => badgeAdapter(ctx, root), /静的な既定値/);
  } finally {
    source.replaceWithText(original);
  }
});
