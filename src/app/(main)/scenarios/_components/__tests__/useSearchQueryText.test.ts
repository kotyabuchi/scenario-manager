// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useSearchQueryText } from '../useSearchQueryText';

import type { FilterParams } from '../../searchParams';

const systems = [{ systemId: 'system-1', name: 'クトゥルフ神話TRPG' }];
const tags = [{ tagId: 'tag-1', name: 'ホラー' }];

const createParams = (overrides: Partial<FilterParams> = {}): FilterParams => ({
  systems: [],
  tags: [],
  minPlayer: null,
  maxPlayer: null,
  minPlaytime: null,
  maxPlaytime: null,
  q: '',
  author: '',
  is: null,
  unmatched: [],
  ...overrides,
});

describe('useSearchQueryText', () => {
  it('確定済みの全条件を検索構文へ変換して初期表示する', () => {
    const committed = createParams({
      q: '深夜',
      author: '山田',
      systems: ['system-1'],
      tags: ['tag-1'],
      is: 'fav',
    });

    const { result } = renderHook(() =>
      useSearchQueryText({
        committed,
        systems,
        tags,
        commitWith: vi.fn(),
      }),
    );

    expect(result.current.value).toBe(
      '深夜 author:山田 system:クトゥルフ神話TRPG tags:ホラー is:fav',
    );
  });

  it('入力中の文字列を保持し、確定済み条件が変わったときに書き直す', () => {
    const commitWith = vi.fn();
    const initial = createParams({ q: '初期' });
    const changed = createParams({ tags: ['tag-1'] });
    const { result, rerender } = renderHook(
      ({ committed }) =>
        useSearchQueryText({
          committed,
          systems,
          tags,
          commitWith,
        }),
      { initialProps: { committed: initial } },
    );

    act(() => result.current.setValue('入力中 author:作者'));
    rerender({ committed: initial });
    expect(result.current.value).toBe('入力中 author:作者');

    rerender({ committed: changed });
    expect(result.current.value).toBe('tags:ホラー');
  });

  it('確定時に検索構文を解析し、指定されていない項目を含む全条件を置き換える', () => {
    const commitWith = vi.fn();
    const { result } = renderHook(() =>
      useSearchQueryText({
        committed: createParams({
          author: '以前の作者',
          systems: ['system-1'],
          is: 'played',
        }),
        systems,
        tags,
        commitWith,
      }),
    );

    act(() => result.current.setValue('新しい語 tags:ホラー'));
    act(() => result.current.submit());

    expect(commitWith).toHaveBeenCalledWith(
      createParams({ q: '新しい語', tags: ['tag-1'] }),
    );
  });

  it('確定時に入力を確定条件の検索構文へ書き直す', () => {
    const { result } = renderHook(() =>
      useSearchQueryText({
        committed: createParams({ tags: ['tag-1'] }),
        systems,
        tags,
        commitWith: vi.fn(),
      }),
    );

    act(() => result.current.setValue('TAGS:ホラー'));
    act(() => result.current.submit());

    expect(result.current.value).toBe('tags:ホラー');
  });
});
