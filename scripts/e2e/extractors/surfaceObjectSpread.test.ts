import { describe, expect, it } from 'vitest';

import { createSourceFixture } from '../fixtures/createSource';
import { createSourceIndex } from '../sourceIndex';
import { extractActions } from './actions';
import { resolveSurfaceCallbacks } from './callbacks';
import { extractRoutes } from './routes';
import { productSurfaceRoots } from './surfaceRoots';
import { extractSurfaces } from './surfaces';

const inspect = (page: string) => {
  const context = createSourceFixture({
    'src/app/page.tsx': page,
    'src/app/about/page.tsx':
      'export default function About() { return <main/>; }',
    'src/app/actions.ts': "'use server'; export async function save() {}",
  });
  const index = createSourceIndex(context);
  const routes = extractRoutes(context.files.map(({ path }) => path));
  const { roots } = productSurfaceRoots(context, index, routes.nodes);
  const { candidates, diagnostics, readProp } = extractSurfaces({
    context,
    index,
    roots,
  });
  const actions = extractActions(context, index);
  const { bindings } = resolveSurfaceCallbacks({
    context,
    index,
    candidates,
    readProp,
    nodes: [...routes.nodes, ...actions.nodes],
    edges: actions.edges,
  });
  return { candidates, diagnostics, readProp, bindings };
};

describe('静的なオブジェクトliteralから供給される描画属性', () => {
  it('属性とspreadの順番で上書きし、未知spreadのないキーだけを確定する', () => {
    const result = inspect(`
declare const unknown: object;
const first = () => {};
const last = () => {};
export default function Page() { return <>
  <button id="spread-last" onClick={first} {...{ 'onClick': last }} />
  <button id="attribute-last" {...{ onClick: first }} onClick={last} />
  <button id="unknown-last" {...{ onClick: first }} {...unknown} />
  <button id="known-last" {...unknown} {...{ onClick: last }} />
  <button id="no-click" {...{ title: '説明' }} />
</>; }`);
    const clicks = result.candidates.filter(
      ({ site }) => site.kind === 'interaction' && site.event === 'click',
    );
    expect(
      clicks.map(({ site, value }) => [
        site.locator.at(-1),
        value.kind === 'bound' ? value.expression.getText() : value.kind,
      ]),
    ).toEqual([
      ['id=spread-last', 'last'],
      ['id=attribute-last', 'last'],
      ['id=unknown-last', 'unknown'],
      ['id=known-last', 'last'],
    ]);
  });

  it('ローカルconstのshorthandを提供元frameから正規Actionへ結ぶ', () => {
    const result = inspect(`
import { save } from './actions';
const SaveButton = ({ onClick: handle }) => {
  const attributes = { onClick: handle };
  return <button {...attributes} />;
};
const ShorthandButton = ({ onClick }) => {
  const attributes = { onClick } as const;
  return <button {...(attributes)} />;
};
export default function Page(){
  return <><SaveButton onClick={save}/><ShorthandButton onClick={save}/></>;
}`);
    expect(result.diagnostics).toEqual([]);
    expect(result.candidates).toHaveLength(2);
    for (const { value } of result.candidates) {
      if (value.kind !== 'bound')
        throw new Error('供給されたcallbackがありません。');
      const handler = result.readProp(value.frame, value.expression);
      expect(handler?.kind).toBe('bound');
      expect(handler?.kind === 'bound' && handler.expression.getText()).toBe(
        'save',
      );
      expect(value.source.file).toBe('src/app/page.tsx');
    }
    expect(
      result.bindings.map(({ branches }) => branches[0]?.resolution),
    ).toEqual(
      Array.from({ length: 2 }, () => ({
        kind: 'resolved',
        targetIds: ['action:src/app/actions.ts#save'],
      })),
    );
  });

  it('直接のshorthand importと、const hrefをそれぞれの値として扱う', () => {
    const result = inspect(`
import { save as onClick } from './actions';
export default function Page() {
  const href = '/about';
  return <><button {...{onClick}}/><a {...{href}}>About</a></>;
}`);
    expect(result.diagnostics).toEqual([]);
    expect(
      result.bindings.map(({ branches }) => branches[0]?.resolution),
    ).toEqual([
      { kind: 'resolved', targetIds: ['action:src/app/actions.ts#save'] },
      { kind: 'resolved', targetIds: ['page:src/app/about/page.tsx'] },
    ]);
  });

  it('未知オブジェクトの後の明示childrenは、その供給frameのまま描画する', () => {
    const result = inspect(`
declare const unknown: object;
const Wrapper = ({ child, children }) =>
  <div {...{children: child}} {...unknown}>{children}</div>;
export default function Page() {
  return <Wrapper
    child={<button id="overwritten" onClick={ghost}/>}
    children={<button id="displayed" onClick={accepted}/>}
  />;
}`);
    const boundClicks = result.candidates.filter(
      ({ site, value }) =>
        site.kind === 'interaction' &&
        site.event === 'click' &&
        value.kind === 'bound',
    );
    expect(boundClicks.map(({ site }) => site.locator.at(-1))).toEqual([
      'id=displayed',
    ]);
  });

  it.each([
    '{ [field]: save, onChange: save }',
    '{ ...unknown, onClick: save }',
    '{ onClick() { return save(); } }',
    '{ get onClick() { return save; } }',
    '{ set onClick(callback) { save(callback); } }',
    '{ "__proto__": proto, onClick: save }',
    '(await { onClick: save })',
  ])('不明なproperty形の %s は確定しない', (attributes) => {
    const result = inspect(`export default async function Page() {
      return <button {...${attributes}/>;
    }`);
    expect(result.candidates.some(({ value }) => value.kind === 'bound')).toBe(
      false,
    );
    expect(
      result.candidates.some(({ value }) => value.kind === 'unknown'),
    ).toBe(true);
  });

  it.each([
    'let attributes = { onClick: save };',
    'const attributes = { onClick: save }; attributes.onClick = replacement;',
    'const attributes = { onClick: save }; Object.assign(attributes, { onClick: replacement });',
    'const attributes = { onClick: save }; capture({ attributes });',
    'const attributes = { onClick: save }; const alias = attributes; alias.onClick = replacement;',
    'const attributes = { onClick: save }; const mutate = () => { attributes.onClick = replacement; };',
    'const attributes = { onClick: save }; delete attributes.onClick;',
  ])('外部用途や変更のある %s は確定しない', (statements) => {
    const result = inspect(`export default function Page() {
      ${statements}
      return <button {...attributes}/>;
    }`);
    expect(result.candidates.some(({ value }) => value.kind === 'bound')).toBe(
      false,
    );
    expect(
      result.candidates.some(({ value }) => value.kind === 'unknown'),
    ).toBe(true);
  });

  it('モジュールまたは外部レンダー関数で作ったconstは証明に使わない', () => {
    const result = inspect(`
const attributes = { onClick: save };
export default function Page() {
  const captured = { onClick: save };
  const Nested = () => <button id="other-function" {...captured}/>;
  return <><Nested/><button id="module" {...attributes}/></>;
}
`);
    expect(
      result.candidates
        .filter(
          ({ site }) => site.kind === 'interaction' && site.event === 'click',
        )
        .map(({ value }) => value.kind),
    ).toEqual(['unknown', 'unknown']);
  });

  it.each([
    ['({ onClick } = input);', '<button onClick={onClick}/>'],
    ['({ onClick } = input);', '<button {...{ onClick }}/>'],
    ['({ handler: onClick } = input);', '<button {...{ onClick: onClick }}/>'],
    [
      '({ handler: [onClick = fallback] } = input);',
      '<button {...{ onClick }}/>',
    ],
    ['([, ...onClick] = input);', '<button {...{ onClick }}/>'],
    ['({ ...onClick } = input);', '<button {...{ onClick }}/>'],
  ])('分割代入 %s 後のcallbackは確定しない', (assignment, button) => {
    const result = inspect(`
import { save } from './actions';
export default function Page() {
  function onClick() { save(); }
  ${assignment}
  return ${button};
}
`);
    expect(result.bindings).toHaveLength(1);
    expect(result.bindings[0]?.branches[0]?.resolution.kind).toBe('unresolved');
  });

  it('同名の局所変数、宣言、プロパティへの書き込みはcallback変数を変えない', () => {
    const result = inspect(`
import { save } from './actions';
export default function Page() {
  function onClick() { save(); }
  function local(onClick) { ({ onClick } = input); }
  const { onClick: localClick } = input;
  const holder = {};
  ({ onClick: holder.onClick } = input);
  onClick.helper = input;
  const attributes = { onClick };
  return <button {...attributes}/>;
}
`);
    expect(
      result.bindings.map(({ branches }) => branches[0]?.resolution),
    ).toEqual([
      { kind: 'resolved', targetIds: ['action:src/app/actions.ts#save'] },
    ]);
  });

  it('spreadの未対応イベントを宣言位置つきで報告する', () => {
    const result = inspect(`
const onClickCapture = () => {};
export default function Page(){
  const attributes = { onClickCapture };
  return <button {...attributes}/>;
}
`);
    expect(result.candidates).toEqual([]);
    expect(
      result.diagnostics.map(({ code, source }) => [code, source.line]),
    ).toEqual([['SURFACE_UNSUPPORTED_EVENT', 4]]);
  });
});
