import { stableJson } from './lib.mjs';

import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** レシピに書かれた順序と条件を保ち、色名を見た目から推測しない。 */
export const mergeStyle = (base, override) => {
  const result = { ...base };
  for (const [key, value] of Object.entries(override ?? {}))
    result[key] =
      value && typeof value === 'object' && !Array.isArray(value)
        ? mergeStyle(result[key] ?? {}, value)
        : value;
  return result;
};
export const resolveRecipe = (recipe, args, state, slot) => {
  const selection = { ...recipe.defaultVariants, ...args };
  const layers = [recipe.base ?? {}];
  for (const [key, values] of Object.entries(recipe.variants ?? {}))
    layers.push(values[selection[key]] ?? {});
  for (const compound of recipe.compoundVariants ?? [])
    if (
      Object.entries(compound)
        .filter(([key]) => key !== 'css')
        .every(([key, value]) =>
          Array.isArray(value)
            ? value.includes(selection[key])
            : value === selection[key],
        )
    )
      layers.push(compound.css);
  return layers.reduce((result, layer) => {
    let active = slot ? (layer[slot] ?? {}) : layer;
    if (state === 'hover')
      active = mergeStyle(
        mergeStyle(active, active._hover),
        active._hover?.['&:not([disabled])'],
      );
    if (args.disabled || args.loading)
      active = mergeStyle(active, active._disabled);
    return mergeStyle(result, active);
  }, {});
};

export const writeMatrix = async (root) => {
  const path = resolve(root, 'docs/designs/openpencil/project.json');
  const project = JSON.parse(await readFile(path, 'utf8'));
  const contract = JSON.parse(
    await readFile(
      resolve(root, 'docs/designs/openpencil/generated/panda.contract.json'),
      'utf8',
    ),
  );
  const button = project.components.find((c) => c.name === 'Button'),
    select = project.components.find((c) => c.name === 'Select');
  const buttonRecipe = contract.components.find(
    (c) => c.name === 'Button',
  ).recipeDefinition;
  const selectRecipe = contract.components.find(
    (c) => c.name === 'Select',
  ).recipeDefinition;
  const makeBindings = (style) => {
    const bindings = {};
    if (style.bg) bindings['fills/0/color'] = `colors.${style.bg}`;
    if (style.borderColor)
      bindings['strokes/0/color'] = `colors.${style.borderColor}`;
    if (
      style.opacity &&
      contract.tokens.some((t) => t.name === `opacity.${style.opacity}`)
    )
      bindings.opacity = `opacity.${style.opacity}`;
    return bindings;
  };
  button.captures = [];
  for (const variant of Object.keys(buttonRecipe.variants.variant))
    for (const status of Object.keys(buttonRecipe.variants.status))
      for (const size of Object.keys(buttonRecipe.variants.size))
        for (const state of ['default', 'hover', 'disabled', 'loading']) {
          const args = {
            variant,
            status,
            size,
            disabled: state === 'disabled',
            loading: state === 'loading',
          };
          const style = resolveRecipe(buttonRecipe, args, state);
          button.captures.push({
            id: `${variant}-${status}-${size}-${state}`,
            storyId: 'ui-button--default',
            args,
            state: state === 'hover' ? 'hover' : 'rest',
            bindings: makeBindings(style),
            textToken: `colors.${style.color}`,
            designProperties: { variant, status, size, state },
          });
        }
  select.captures = [];
  for (const variant of Object.keys(selectRecipe.variants.variant))
    for (const state of [
      'default',
      'hover',
      'disabled',
      'selected',
      'multiple',
    ]) {
      const args = {
        variant,
        disabled: state === 'disabled',
        multiple: state === 'multiple',
      };
      const style = resolveRecipe(selectRecipe, args, state, 'trigger');
      const selectLabels =
        state === 'selected'
          ? ['クトゥルフ神話TRPG 第7版']
          : state === 'multiple'
            ? ['クトゥルフ神話TRPG 第7版', 'ダンジョンズ＆ドラゴンズ 5版']
            : [];
      select.captures.push({
        id: `${variant}-${state}`,
        storyId: 'ui-select--default',
        args,
        state: state === 'hover' ? 'hover' : 'rest',
        bindings: makeBindings(style),
        textToken: `colors.${style.color}`,
        selectLabels,
        designProperties: { variant, state },
      });
    }
  project.components = [
    button,
    select,
    {
      name: 'SelectMenu',
      recipe: select.recipe,
      recipeKind: select.recipeKind,
      source: select.source,
      storyFile: select.storyFile,
      target: '[data-scope="select"][data-part="content"]',
      captures: ['default', 'selected', 'multiple'].map((state) => ({
        id: state,
        storyId: 'ui-select--default',
        args: { variant: 'form', multiple: state === 'multiple' },
        state: 'rest',
        bindings: { 'fills/0/color': 'colors.white' },
        open: true,
        selectLabels:
          state === 'default'
            ? []
            : state === 'selected'
              ? ['クトゥルフ神話TRPG 第7版']
              : ['クトゥルフ神話TRPG 第7版', 'ダンジョンズ＆ドラゴンズ 5版'],
        designProperties: { state },
      })),
    },
  ];
  for (const component of contract.components.filter(
    (item) => !['Button', 'Select', 'SelectMenu'].includes(item.name),
  )) {
    const target = JSON.parse(
      JSON.stringify(
        project.components.find((item) => item.name === component.name) ??
          component,
      ),
    );
    delete target.recipeDefinition;
    delete target.dotDefinition;
    delete target.dependencies;
    delete target.toneByVariant;
    delete target.fixedPillProps;
    if (component.name === 'IconButton') {
      target.captures = button.captures.map((sample) => ({
        ...sample,
        storyId: 'ui-iconbutton--default',
      }));
    } else if (component.name === 'Badge') {
      target.captures = [];
      for (const variant of Object.keys(
        component.recipeDefinition.variants.variant,
      ))
        for (const showDot of [true, false]) {
          const style = resolveRecipe(
            component.recipeDefinition,
            { variant, showDot },
            'default',
          );
          const dot = component.dotDefinition[variant];
          target.captures.push({
            id: `${variant}-${showDot ? 'dot' : 'no-dot'}`,
            storyId: 'elements-badge--default',
            args: { variant, showDot, children: target.defaultLabel },
            state: 'rest',
            bindings: makeBindings(style),
            textToken: `colors.${style.color}`,
            ...(showDot
              ? { dotToken: `colors.${dot.backgroundColor ?? dot.bg}` }
              : {}),
            designProperties: { variant, showDot: String(showDot) },
          });
        }
    }
    project.components.push(target);
  }
  await writeFile(path, stableJson(project));
  process.stdout.write(
    `部品行列を固定しました: ${project.components.map((c) => `${c.name} ${c.captures.length}`).join(', ')}\n`,
  );
};

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
)
  await writeMatrix(resolve(dirname(fileURLToPath(import.meta.url)), '../..'));
