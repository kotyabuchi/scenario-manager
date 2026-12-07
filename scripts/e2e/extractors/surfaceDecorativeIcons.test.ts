import { describe, expect, it } from 'vitest';

import { createSourceFixture } from '../fixtures/createSource';
import { createSourceIndex } from '../sourceIndex';
import { extractRoutes } from './routes';
import { productSurfaceRoots } from './surfaceRoots';
import { extractSurfaces } from './surfaces';

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const packageName = '@phosphor-icons/react';
const packagePath = 'node_modules/@phosphor-icons/react';
const readPackage = (file: string) =>
  readFileSync(join(process.cwd(), packagePath, file), 'utf8');
const packageManifest = readPackage('package.json');
const iconDeclaration = readPackage('dist/ssr/ArrowLeft.d.ts');

const inspect = (tsx: string) => {
  const context = createSourceFixture({
    'src/app/page.tsx': tsx,
    [`${packagePath}/package.json`]: packageManifest,
    [`${packagePath}/dist/index.d.ts`]: 'export * from "./ssr/ArrowLeft";',
    [`${packagePath}/dist/ssr/index.d.ts`]: [
      'export * from "./ArrowLeft";',
      'export { default as SSRBase } from "../lib/SSRBase";',
    ].join('\n'),
    [`${packagePath}/dist/ssr/ArrowLeft.d.ts`]: iconDeclaration,
    [`${packagePath}/dist/lib/types.d.ts`]:
      'export type Icon = (props: unknown) => unknown;',
    [`${packagePath}/dist/lib/SSRBase.d.ts`]:
      'import type { Icon } from "./types"; declare const Base: Icon; export default Base;',
  });
  const index = createSourceIndex(context);
  const routes = extractRoutes(context.files.map(({ path }) => path));
  const { roots } = productSurfaceRoots(context, index, routes.nodes);
  return extractSurfaces({ context, index, roots });
};

describe('Phosphorの固定SSRアイコンを描画として扱う', () => {
  it('確認済みのSSR実装にのみ適用する', () => {
    expect(JSON.parse(packageManifest)).toMatchObject({
      name: packageName,
      version: '2.1.10',
    });
  });

  it('同名exportとIcon exportの装飾属性だけを処理し、親の操作を保持する', () => {
    const result =
      inspect(`import { ArrowLeft as Back, ArrowLeftIcon } from '@phosphor-icons/react/ssr';
export default function Page() {
  return <button onClick={save}>
    <Back size={18} aria-hidden weight="bold" />
    <ArrowLeftIcon size="16" aria-hidden={true} mirrored={false} className="icon" />
  </button>;
}`);
    expect(result.diagnostics).toEqual([]);
    expect(result.candidates.map(({ value }) => value.kind)).toEqual(['bound']);
  });

  it.each([
    '<ArrowLeft><button onClick={hidden} /></ArrowLeft>',
    '<ArrowLeft children={unknownChildren} />',
    '<ArrowLeft {...props} aria-hidden />',
    '<ArrowLeft className={decorate()} />',
    '<ArrowLeft color={<button onClick={hidden} />} />',
    '<ArrowLeft alt="戻る" />',
    '<ArrowLeft onClick={doSomething} />',
    '<ArrowLeft onClickCapture={doSomething} />',
    '<ArrowLeft ref={register} />',
    '<ArrowLeft as={Unknown} />',
    '<ArrowLeft dangerouslySetInnerHTML={unsafe} />',
    '<SSRBase />',
  ])('転送や外部の描画を隠す %s は報告に残す', (jsx) => {
    const result =
      inspect(`import { ArrowLeft, SSRBase } from '@phosphor-icons/react/ssr';
export default function Page() { return ${jsx}; }`);
    expect(result.diagnostics.map(({ code }) => code)).toEqual([
      'SURFACE_UNRESOLVED_COMPONENT',
    ]);
    expect(result.candidates).toEqual([]);
  });

  it.each([
    "import type { ArrowLeft } from '@phosphor-icons/react/ssr';",
    "import { type ArrowLeft } from '@phosphor-icons/react/ssr';",
    "import { ArrowLeft } from '@phosphor-icons/react';",
    "import { ArrowLeft as RealIcon } from '@phosphor-icons/react/ssr'; declare const ArrowLeft: unknown;",
    "import { ArrowLeft as RealIcon } from '@phosphor-icons/react/ssr'; const ArrowLeft = RealIcon;",
  ])('同名や型専用importでは確定しない: %s', (declaration) => {
    const result = inspect(`${declaration}
export default function Page() { return <ArrowLeft aria-hidden />; }`);
    expect(result.diagnostics.map(({ code }) => code)).toEqual([
      'SURFACE_UNRESOLVED_COMPONENT',
    ]);
    expect(result.candidates).toEqual([]);
  });
});
