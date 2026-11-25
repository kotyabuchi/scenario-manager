import { badgeAdapter } from './badge-adapter.mjs';
import {
  aliasTarget,
  dimension,
  fileHash,
  putToken,
  repoPath,
  sha256,
  stableJson,
} from './lib.mjs';
import { toolEnvironment } from './runtime.mjs';
import { portableTokenPath } from './validation.mjs';

import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const rootRequire = createRequire(join(root, 'package.json'));
const toolRequire = createRequire(join(root, 'tools/openpencil/package.json'));
const { z } = rootRequire('zod');
const { parse, converter } = toolRequire('culori');
const rgb = converter('rgb');
const projectPath = 'docs/designs/openpencil/project.json';
const generated = join(root, 'docs/designs/openpencil/generated');
const cli = join(root, 'tools/openpencil/cli.mjs');

const captureSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    storyId: z.string(),
    args: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
    state: z.enum(['rest', 'hover']),
    bindings: z.record(z.string(), z.string()),
    textToken: z.string().optional(),
    dotToken: z.string().optional(),
    designProperties: z.record(z.string(), z.string()).optional(),
    open: z.boolean().optional(),
    selectLabels: z.array(z.string()).optional(),
  })
  .strict();
const projectSchema = z
  .object({
    schemaVersion: z.literal(1),
    toolVersion: z.string(),
    storybookUrl: z.url(),
    locale: z.string(),
    timezone: z.string(),
    fontFamily: z.string(),
    comparison: z
      .object({
        pixelThreshold: z.number().min(0).max(1),
        maxDifferentPixelRatio: z.number().min(0).max(1),
      })
      .strict(),
    viewports: z.record(
      z.string(),
      z
        .object({
          width: z.number().int().positive(),
          height: z.number().int().positive(),
        })
        .strict(),
    ),
    components: z.array(
      z
        .object({
          name: z.string(),
          source: z.string(),
          storyFile: z.string(),
          recipe: z.string(),
          recipeKind: z.enum(['recipes', 'slotRecipes', 'localCva']),
          recipeSource: z.string().optional(),
          textProperty: z.string().optional(),
          defaultLabel: z.string().optional(),
          sizing: z.enum(['hug', 'fixed']).optional(),
          target: z.string(),
          captures: z.array(captureSchema),
        })
        .strict(),
    ),
  })
  .strict();

const project = projectSchema.parse(
  JSON.parse(await readFile(repoPath(root, projectPath), 'utf8')),
);

export const runCli = (args) => {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: toolEnvironment(root),
    timeout: 120000,
    windowsHide: true,
  });
  if (result.status !== 0)
    throw new Error(
      result.stderr ||
        result.stdout ||
        result.error?.message ||
        'OpenPencil CLI失敗',
    );
  return result.stdout;
};

const writeJson = async (path, value) => {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, stableJson(value));
};

/** 原色は変えず、デザイン用sRGBを別の表現として生成する。 */
const dtcgValue = (token) => {
  const category = token.extensions.category;
  const value = token.originalValue;
  if (category === 'colors') {
    const color = typeof value === 'string' ? rgb(parse(value)) : undefined;
    if (!color) return undefined;
    return {
      $type: 'color',
      $value: {
        colorSpace: 'srgb',
        components: [color.r, color.g, color.b].map((channel) =>
          Math.max(0, Math.min(1, channel)),
        ),
        alpha: color.alpha ?? 1,
      },
    };
  }
  if (
    [
      'spacing',
      'sizes',
      'radii',
      'fontSizes',
      'letterSpacings',
      'blurs',
    ].includes(category)
  ) {
    const size = dimension(value);
    return size ? { $type: 'dimension', $value: size } : undefined;
  }
  if (['opacity', 'zIndex', 'lineHeights', 'fontWeights'].includes(category)) {
    const number = Number(value);
    return Number.isFinite(number)
      ? {
          $type: category === 'fontWeights' ? 'fontWeight' : 'number',
          $value: category === 'opacity' ? number * 100 : number,
        }
      : undefined;
  }
  if (category === 'fonts' && typeof value === 'string') {
    const family = value.replaceAll(
      'var(--font-noto-sans-jp)',
      project.fontFamily,
    );
    if (family.includes('var(')) return undefined;
    const families = family
      .split(',')
      .map((name) => name.trim().replace(/^['"]|['"]$/g, ''));
    return {
      $type: 'fontFamily',
      $value: families.length === 1 ? families[0] : families,
    };
  }
  if (category === 'durations' && typeof value === 'string') {
    const match = /^(\d+(?:\.\d+)?)(ms|s)$/.exec(value);
    return match
      ? {
          $type: 'duration',
          $value: { value: Number(match[1]), unit: match[2] },
        }
      : undefined;
  }
  return undefined;
};

const build = async () => {
  const pandaRequire = createRequire(rootRequire.resolve('@pandacss/dev'));
  const ctx = await pandaRequire('@pandacss/node').loadConfigAndCreateContext({
    cwd: root,
  });
  const config = ctx.conf.config;
  const tokens = ctx.tokens.allTokens
    .filter((token) => !token.extensions.isVirtual)
    .map((token) => ({
      name: token.name,
      path: token.path,
      type: token.type ?? null,
      originalValue: token.originalValue,
      value: token.value,
      extensions: token.extensions,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const byName = new Map(tokens.map((token) => [token.name, token]));
  // Pandaのspacing.0.5の末尾は1つのキー。DTCGの階層区切りと混同しない。
  const portablePaths = new Map(
    tokens.map((token) => [token.name, portableTokenPath(token.path)]),
  );
  const portableNames = [...portablePaths.values()].map((path) =>
    path.join('.'),
  );
  if (new Set(portableNames).size !== portableNames.length)
    throw new Error('DTCG名への変換で衝突しました。');
  const portable = new Map();
  const skipped = [];
  for (const token of tokens) {
    if (aliasTarget(token.originalValue)) continue;
    const output = dtcgValue(token);
    if (output)
      portable.set(token.name, {
        ...output,
        $extensions: {
          'scenario-manager': {
            source: token.name,
            originalValue: token.originalValue,
            ...(token.extensions.category === 'opacity'
              ? { designScale: 100 }
              : {}),
            cssVariable: token.extensions.var,
          },
        },
      });
    else
      skipped.push({
        name: token.name,
        reason: '複合値・相対値・未対応型。panda.contract.jsonに原本を保持。',
      });
  }
  const resolveAlias = (name, ancestors = []) => {
    if (portable.has(name)) return portable.get(name);
    if (ancestors.includes(name))
      throw new Error(`トークン参照が循環しています: ${name}`);
    const token = byName.get(name);
    const target = aliasTarget(token?.originalValue);
    if (!target) return undefined;
    const original = resolveAlias(target, [...ancestors, name]);
    if (!original) return undefined;
    const result = {
      $type: original.$type,
      $value: `{${portablePaths.get(target).join('.')}}`,
      $extensions: {
        'scenario-manager': {
          source: name,
          originalValue: token.originalValue,
          cssVariable: token.extensions.var,
        },
      },
    };
    portable.set(name, result);
    return result;
  };
  for (const token of tokens.filter((item) =>
    aliasTarget(item.originalValue),
  )) {
    if (!resolveAlias(token.name))
      skipped.push({
        name: token.name,
        reason: '参照先が未対応。原本を保持。',
      });
  }
  const dtcg = {};
  for (const [name, token] of [...portable].sort(([a], [b]) =>
    a.localeCompare(b, 'en'),
  ))
    putToken(dtcg, portablePaths.get(name), token);
  const components = project.components.map((component) => {
    if (component.recipeKind === 'localCva') {
      if (
        component.name !== 'Badge' ||
        component.recipe !== 'pill' ||
        component.recipeSource !== 'src/components/elements/pill/styles.ts'
      )
        throw new Error(`未対応のlocal cvaです: ${component.name}`);
      return { ...component, ...badgeAdapter(ctx, root) };
    }
    const recipe = config.theme[component.recipeKind]?.[component.recipe];
    if (!recipe) throw new Error(`レシピがありません: ${component.recipe}`);
    return { ...component, recipeDefinition: recipe };
  });
  const sources = [
    ...new Set([
      ...ctx.conf.dependencies
        .filter((path) => !path.includes('node_modules'))
        .map((path) =>
          relative(root, resolve(root, path)).replaceAll('\\', '/'),
        ),
      projectPath,
      'tools/openpencil/lib.mjs',
      'tools/openpencil/visual.mjs',
      'tools/openpencil/parallel-capture.mjs',
      'tools/openpencil/runtime.mjs',
      'tools/openpencil/validation.mjs',
      'tools/openpencil/cli.mjs',
      'tools/openpencil/windows-runtime.mjs',
      'tools/openpencil/compat.mjs',
      'tools/openpencil/property-layout.mjs',
      'tools/openpencil/badge-adapter.mjs',
      'tools/openpencil/badge-layout.mjs',
      'tools/openpencil/native.mjs',
      'tools/openpencil/matrix.mjs',
      'docs/designs/openpencil/font.json',
      '.storybook/main.ts',
      '.storybook/preview.ts',
      'tools/openpencil/workflow.mjs',
      'tools/openpencil/package.json',
      'tools/openpencil/package-lock.json',
      ...components.flatMap((component) => [
        component.source,
        component.storyFile,
        ...(component.dependencies ?? []),
      ]),
    ]),
  ].sort();
  const sourceHashes = Object.fromEntries(
    sources.map((path) => [path, fileHash(root, path)]),
  );
  const contract = {
    schemaVersion: 1,
    toolVersion: project.toolVersion,
    project,
    sourceHashes,
    tokens,
    components,
  };
  // 実装本体の修正は許容し、トークンと部品APIの変更だけを再承認対象にする。
  const compatibility = {
    project,
    tokens,
    components: components.map(({ recipeDefinition, ...component }) => ({
      ...component,
      variants: Object.fromEntries(
        Object.entries(recipeDefinition.variants ?? {}).map(([key, values]) => [
          key,
          Object.keys(values),
        ]),
      ),
      defaultVariants: recipeDefinition.defaultVariants ?? {},
      slots: recipeDefinition.slots ?? [],
    })),
  };
  const tokenText = stableJson(dtcg);
  const files = {
    'panda.contract.json': contract,
    'tokens/Panda/Base.tokens.json': dtcg,
    'import-tokens.json': {
      files: [{ path: 'Panda/Base.tokens.json', text: tokenText }],
    },
    'unsupported-tokens.json': skipped.sort((a, b) =>
      a.name.localeCompare(b.name, 'en'),
    ),
  };
  return {
    ...files,
    'manifest.json': {
      schemaVersion: 1,
      contractSha256: sha256(stableJson(contract)),
      compatibilitySha256: sha256(stableJson(compatibility)),
      files: Object.fromEntries(
        Object.entries(files).map(([path, data]) => [
          path,
          sha256(stableJson(data)),
        ]),
      ),
      tokenCount: tokens.length,
      portableTokenCount: portable.size,
      unsupportedTokenCount: skipped.length,
    },
  };
};

const sync = async (check) => {
  const files = await build();
  for (const [name, value] of Object.entries(files)) {
    const path = join(generated, name);
    if (check) {
      const existing = await readFile(path, 'utf8').catch(() => '');
      if (existing !== stableJson(value))
        throw new Error(
          `デザイン契約が古いか改変されています: ${name}。pnpm design:sync を実行してください。`,
        );
    } else await writeJson(path, value);
  }
  process.stdout.write(
    `${check ? '検証' : '出力'}完了: ${files['manifest.json'].portableTokenCount}トークン。未変換値はunsupported-tokens.jsonに記録。\n`,
  );
};

const main = async () => {
  const command = process.argv[2];
  if (command === 'sync' || command === 'check')
    return sync(command === 'check');
  if (command === 'cli') {
    process.stdout.write(runCli(process.argv.slice(3)));
    return;
  }
  if (command === 'capture' || command === 'compare') {
    await sync(true);
    const { capture, compare } = await import('./visual.mjs');
    return command === 'capture'
      ? capture({ root, project, generated, args: process.argv.slice(3) })
      : compare({ root, project, generated, args: process.argv.slice(3) });
  }
  if (command === 'reference') {
    await sync(true);
    const { freezeReference } = await import('./reference.mjs');
    return freezeReference({
      root,
      generated,
      args: process.argv.slice(3),
      runCli,
    });
  }
  if (command === 'library' || command === 'library-check') {
    await sync(true);
    const { buildLibrary, checkLibrary } = await import('./library.mjs');
    return command === 'library'
      ? buildLibrary({ root, project, generated, runCli })
      : checkLibrary({ root, generated });
  }
  if (command === 'doctor') {
    const installed = JSON.parse(
      await readFile(
        join(
          root,
          'tools/openpencil/node_modules/@open-pencil/cli/package.json',
        ),
        'utf8',
      ),
    );
    if (installed.version !== project.toolVersion)
      throw new Error('CLIバージョンが契約と不一致です。');
    process.stdout.write(`CLI ${installed.version}\n`);
    process.stdout.write(runCli(['documents', 'list', '--json']));
    return;
  }
  throw new Error(
    'sync / check / capture / compare / doctor / cli を指定してください。',
  );
};

main().catch((error) => {
  process.stderr.write(`${error.stack ?? error}\n`);
  process.exitCode = 1;
});
