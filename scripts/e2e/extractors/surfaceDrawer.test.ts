import { describe, expect, it } from 'vitest';

import { createSourceFixture } from '../fixtures/createSource';
import { buildInventory } from '../inventory';

const inspect = (source: string) =>
  buildInventory(
    createSourceFixture({
      'src/app/page.tsx': source,
      'src/app/actions.ts':
        "'use server'; export async function toggle() {} export async function save() {}",
      'node_modules/@ark-ui/react/drawer.d.ts':
        "export * as Drawer from './dist/components/drawer/drawer';",
      'node_modules/@ark-ui/react/dist/components/drawer/drawer.d.ts': [
        "export { DrawerRoot as Root } from './drawer-root';",
        "export { DrawerContent as Content } from './drawer-content';",
        "export { DrawerTitle as Title } from './drawer-title';",
      ].join('\n'),
      'node_modules/@ark-ui/react/dist/components/drawer/drawer-root.d.ts':
        'export declare const DrawerRoot: (props: unknown) => unknown;',
      'node_modules/@ark-ui/react/dist/components/drawer/drawer-content.d.ts':
        'export declare const DrawerContent: (props: unknown) => unknown;',
      'node_modules/@ark-ui/react/dist/components/drawer/drawer-title.d.ts':
        'export declare const DrawerTitle: (props: unknown) => unknown;',
      'node_modules/@ark-ui/react/dialog.d.ts':
        'export declare const Dialog: { Root: unknown; Content: unknown; Title: unknown };',
      'node_modules/@ark-ui/react/portal.d.ts':
        'export declare function Portal(props: unknown): unknown;',
    }),
  ).surfaceAnalysis;

const modal = `
  import { Drawer as Sheet } from '@ark-ui/react/drawer';
  import { Dialog } from '@ark-ui/react/dialog';
  import { Portal } from '@ark-ui/react/portal';
  import { toggle, save } from './actions';
  const Modal = ({ mobileSheet = false }) => {
    const Title = mobileSheet ? Sheet.Title : Dialog.Title;
    if (mobileSheet) {
      return <Sheet.Root onOpenChange={toggle}>
        <Portal><Sheet.Content><Title>変更</Title><button onClick={save}/></Sheet.Content></Portal>
      </Sheet.Root>;
    }
    return <Dialog.Root onOpenChange={toggle}>
      <Dialog.Content><Title>変更</Title><button onClick={save}/></Dialog.Content>
    </Dialog.Root>;
  };
  const Confirm = ({ mobileSheet = false }) => <Modal mobileSheet={mobileSheet} />;
`;

describe('実Ark Drawerの描画境界', () => {
  it('明示的な短縮属性を転送してDrawerを選び、Dialogと別の表示面に置く', () => {
    const result = inspect(`${modal}
      export default function Page() {
        return <><Confirm id="drawer" mobileSheet/><Confirm id="dialog" mobileSheet={false}/></>;
      }`);
    expect(result.diagnostics).toEqual([]);
    const mounts = new Map(
      result.sites
        .filter(({ kind }) => kind === 'mount')
        .map((site) => [site.id, site.tag]),
    );
    const tags = result.bindings.map(({ siteId, mountSiteIds, branches }) => ({
      tag: result.sites.find(({ id }) => id === siteId)?.tag,
      drawer: mountSiteIds
        .map((id) => mounts.get(id))
        .filter((tag) => tag?.startsWith('package:@ark-ui/react/drawer#')),
      result: branches[0]?.resolution,
    }));
    expect(tags).toEqual(
      expect.arrayContaining([
        {
          tag: 'package:@ark-ui/react/drawer#Drawer.Root',
          drawer: ['package:@ark-ui/react/drawer#Drawer.Root'],
          result: {
            kind: 'resolved',
            targetIds: ['action:src/app/actions.ts#toggle'],
          },
        },
        {
          tag: 'package:@ark-ui/react/dialog#Dialog.Root',
          drawer: [],
          result: {
            kind: 'resolved',
            targetIds: ['action:src/app/actions.ts#toggle'],
          },
        },
        {
          tag: 'intrinsic:button',
          drawer: [
            'package:@ark-ui/react/drawer#Drawer.Root',
            'package:@ark-ui/react/drawer#Drawer.Content',
          ],
          result: {
            kind: 'resolved',
            targetIds: ['action:src/app/actions.ts#save'],
          },
        },
        {
          tag: 'intrinsic:button',
          drawer: [],
          result: {
            kind: 'resolved',
            targetIds: ['action:src/app/actions.ts#save'],
          },
        },
      ]),
    );
    expect(tags).toHaveLength(4);
  });

  it('後続の未知spreadで短縮属性を上書きできるときは、どちらか一方に確定しない', () => {
    const result = inspect(`${modal}
      declare const overrides: object;
      export default function Page() { return <Confirm mobileSheet {...overrides}/>; }
    `);
    expect(result.diagnostics.map(({ code }) => code)).toContain(
      'SURFACE_UNRESOLVED_COMPONENT',
    );
    expect(
      result.sites.filter(
        ({ tag, kind }) =>
          kind === 'interaction' && /(?:Dialog|Drawer)\.Root$/u.test(tag),
      ),
    ).toHaveLength(2);
  });

  it.each([
    [
      "import type { Drawer as Sheet } from '@ark-ui/react/drawer';",
      'return <Sheet.Root><button onClick={save}/></Sheet.Root>;',
    ],
    [
      "import { Drawer as Sheet } from '@ark-ui/react/drawer';",
      'consume(Sheet); return <Sheet.Root><button onClick={save}/></Sheet.Root>;',
    ],
    [
      "import { Drawer as Sheet } from '@ark-ui/react/drawer';",
      'return <Sheet.Root {...opaque}><button onClick={save}/></Sheet.Root>;',
    ],
    [
      "import { Drawer as Sheet } from '@ark-ui/react/drawer';",
      'return <Sheet.Root><Sheet.Content asChild><button onClick={save}/></Sheet.Content></Sheet.Root>;',
    ],
    [
      "import { Drawer as Sheet } from '@ark-ui/react/drawer';",
      'return <Sheet.Content><button onClick={save}/></Sheet.Content>;',
    ],
  ])('実体や転送を確認できない子の作用を認定しない', (imports, statement) => {
    const result = inspect(`
      ${imports}
      import { save } from './actions';
      declare function consume(value: unknown): void;
      declare const opaque: object;
      export default function Page() { ${statement} }
    `);
    expect(result.bindings).toEqual([]);
    expect(result.diagnostics.map(({ code }) => code)).toContain(
      'SURFACE_UNRESOLVED_COMPONENT',
    );
  });
});
