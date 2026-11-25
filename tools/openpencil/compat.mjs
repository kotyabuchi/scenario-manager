import { patchInstancePropertyLayout } from './property-layout.mjs';

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';

const CORE_VERSION = '0.16.0';
const COMPONENTS_SHA256 =
  '61fb69e00b298c5ce7270781dab94d5220d8e32bc869e602baaaa9dd8f0a9198';
const OPENTYPE_SHA256 =
  '5302c84fa5bc38818e3ea1e3fc5bd1ea47cf9197f0ad32603251f5c520c8b4ad';
const opentypeUrl = new URL(
  './node_modules/@open-pencil/core/dist/text/opentype.js',
  import.meta.url,
).href;
const componentsUrl = new URL(
  './node_modules/@open-pencil/core/dist/figma-api/components.js',
  import.meta.url,
).href;
const coreVersion = JSON.parse(
  readFileSync(
    new URL('./node_modules/@open-pencil/core/package.json', import.meta.url),
    'utf8',
  ),
).version;

/** 固定版のVARIANT報告とHUG寸法更新を補正し、依存パッケージは変更しない。 */
export const patchComponentProperties = (source, version) => {
  if (
    version !== CORE_VERSION ||
    createHash('sha256').update(source).digest('hex') !== COMPONENTS_SHA256
  ) {
    throw new Error(
      'OpenPencilの固定版とVARIANT互換修正が一致しません。修正の再検証が必要です。',
    );
  }
  const normalized = source.replaceAll('\r\n', '\n');
  const start = normalized.indexOf(
    'function componentProperties(target, internals) {',
  );
  const end = normalized.indexOf('\nfunction findDefinition(', start);
  if (start < 0 || end < 0)
    throw new Error('OpenPencilのcomponentPropertiesを特定できません。');
  const corrected = `function componentProperties(target, internals) {
  const node = raw(target, internals);
  if (node.type !== "INSTANCE") return {};
  const scene = graph(target, internals);
  const component = scenarioInstanceMainComponent(scene, node);
  const set = component?.parentId ? getComponentSet(scene, component.parentId) : undefined;
  const selected = component && set ? variantValues(scene, set.id, component) : {};
  return Object.fromEntries(componentPropertyDefinitions(scene, node).map((definition) => {
    const assigned = node.componentPropertyAssignments[definition.id] ?? definition.defaultValue;
    const value = definition.type === "VARIANT" ? selected[definition.name] ?? assigned : assigned;
    return [propertyName(definition), {
      type: definition.type,
      value: definition.type === "BOOLEAN" ? value === "true" : value,
      ...propertyMetadata(target, internals, definition, false)
    }];
  }));
}`;
  return patchInstancePropertyLayout(
    `import { instanceMainComponent as scenarioInstanceMainComponent } from '@open-pencil/scene-graph';\n${normalized.slice(0, start)}${corrected}${normalized.slice(end)}`,
  );
};

/** NodeのCommonJSフォント解析器をdefault経由で参照し、保存字形の欠落を防ぐ。 */
export const patchOpenTypeInterop = (source, version) => {
  if (
    version !== CORE_VERSION ||
    createHash('sha256').update(source).digest('hex') !== OPENTYPE_SHA256
  )
    throw new Error('OpenPencilの固定版とOpenType互換修正が一致しません。');
  const before = 'import * as OpenTypeSync from "opentype.js";';
  if (!source.includes(before))
    throw new Error('OpenType importを特定できません。');
  return source.replace(before, 'import OpenTypeSync from "opentype.js";');
};

registerHooks({
  load(url, context, nextLoad) {
    const result = nextLoad(url, context);
    if (url !== componentsUrl && url !== opentypeUrl) return result;
    const source =
      typeof result.source === 'string'
        ? result.source
        : Buffer.from(result.source).toString('utf8');
    return {
      ...result,
      source:
        url === opentypeUrl
          ? patchOpenTypeInterop(source, coreVersion)
          : patchComponentProperties(source, coreVersion),
    };
  },
});
