import { describe, expect, it } from 'vitest';

import { createSourceFixture } from '../fixtures/createSource';
import { createSourceIndex } from '../sourceIndex';
import { extractDependencies } from './dependencies';

const extract = (code: string) => {
  const source = createSourceFixture({
    'src/data.ts': `
      import { createClient, type SupabaseClient } from '@supabase/supabase-js';
      ${code}
    `,
    'node_modules/@supabase/supabase-js/index.d.ts': `
      import { PostgrestQueryBuilder } from '@supabase/postgrest-js';
      export declare class SupabaseClient {
        from(table: string): PostgrestQueryBuilder;
        schema(name: string): SupabaseClient;
      }
      export declare function createClient(url: string, key: string): SupabaseClient;
    `,
    'node_modules/@supabase/postgrest-js/index.d.ts': `
      export declare class PostgrestQueryBuilder {
        select(columns: string): PostgrestFilterBuilder;
      }
      export declare class PostgrestFilterBuilder {
        eq(column: string, value: string): PostgrestFilterBuilder;
        range(from: number, to: number): PostgrestFilterBuilder;
      }
    `,
  });
  return extractDependencies(source, createSourceIndex(source));
};

describe('閉じた関数へ渡されるDBクライアント', () => {
  it('同じmodule内の複数の実クライアントを同じtableへ結び付ける', () => {
    const result = extract(`
      const load = (client: SupabaseClient) =>
        client.from('session_rows').select('id').eq('name', 'test').range(0, 10);
      const wrap = (client: SupabaseClient) => load(client);
      export const direct = () => load(createClient('', ''));
      export const throughHelper = () => {
        const actual = createClient('', '');
        return wrap(actual);
      };
    `);
    expect(result.diagnostics).toEqual([]);
    expect(result.edges).toContainEqual(
      expect.objectContaining({
        from: 'function:src/data.ts#load',
        to: 'table:session_rows',
        kind: 'uses',
      }),
    );
    expect(result.edges).toContainEqual(
      expect.objectContaining({
        from: 'function:src/data.ts#throughHelper',
        to: 'function:src/data.ts#wrap',
        kind: 'calls',
      }),
    );
  });

  it.each([
    [
      '見えない呼び出し',
      'export { load }; export const run = () => load(createClient("", ""));',
    ],
    [
      '値の持ち出し',
      'declare function later(callback: unknown): void; later(load); export const run = () => load(createClient("", ""));',
    ],
    [
      '別schemaの実引数',
      'export const run = () => load(createClient("", "").schema("private"));',
    ],
    [
      '同名の独自型',
      'declare const fake: SupabaseClient; export const run = () => load(fake);',
    ],
    [
      '不明な実引数も混在',
      'declare const fake: SupabaseClient; export const run = () => [load(createClient("", "")), load(fake)];',
    ],
    [
      '実引数を書き換える',
      'export const run = () => { const client = createClient("", ""); client.from = other; return load(client); };',
    ],
    [
      '実引数を外部へ渡す',
      'declare function escape(value: unknown): void; export const run = () => { const client = createClient("", ""); escape({client}); return load(client); };',
    ],
  ])('%sではtableを推測しない', (_kind, callers) => {
    const result = extract(`
      const load = (client: SupabaseClient) =>
        client.from('session_rows').select('id').range(0, 10);
      ${callers}
    `);
    expect(result.nodes.some((node) => node.id === 'table:session_rows')).toBe(
      false,
    );
    expect(
      result.diagnostics.filter(
        (item) =>
          item.code === 'UNRESOLVED_CALL' &&
          item.anchor?.ownerId === 'function:src/data.ts#load',
      ),
    ).toHaveLength(3);
  });

  it('動的tableや別schemaの診断を連鎖でも保持する', () => {
    const result = extract(`
      export const byName = (name: string) =>
        createClient('', '').from(name).select('id').range(0, 10);
      export const privateRows = () =>
        createClient('', '').schema('private').from('session_rows').select('id');
    `);
    expect(result.diagnostics.map((diag) => diag.code)).toEqual(
      expect.arrayContaining(['UNRESOLVED_DB_TARGET', 'UNRESOLVED_DB_SCHEMA']),
    );
    expect(result.nodes.some((node) => node.id === 'table:session_rows')).toBe(
      false,
    );
  });
});
