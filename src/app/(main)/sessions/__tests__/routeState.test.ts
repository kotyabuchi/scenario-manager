import { describe, expect, it } from 'vitest';

import {
  resolveLegacySessionUrl,
  resolveSessionDetailReturnTo,
  resolveSessionReturnTo,
  sessionSubpageHref,
} from '../routeState';

describe('旧URLと復帰先', () => {
  it('各タブの条件だけを移行する', () => {
    expect(
      resolveLegacySessionUrl(
        new URLSearchParams('tab=public&q=test&roles=player'),
      ),
    ).toBe('/recruitments?q=test');
    expect(
      resolveLegacySessionUrl(
        new URLSearchParams('tab=upcoming&view=calendar&historySort=date_asc'),
      ),
    ).toBe('/sessions?view=calendar');
    expect(
      resolveLegacySessionUrl(new URLSearchParams('tab=history&roles=player')),
    ).toBe('/sessions/history?roles=player');
    expect(resolveLegacySessionUrl(new URLSearchParams('q=test'))).toBeNull();
    expect(
      resolveLegacySessionUrl(new URLSearchParams('tab=invalid')),
    ).toBeNull();
  });
  it('許可された一覧以外を拒否する', () => {
    expect(resolveSessionReturnTo('/recruitments?q=test')).toBe(
      '/recruitments?q=test',
    );
    expect(resolveSessionReturnTo('/sessions/history?roles=player')).toBe(
      '/sessions/history?roles=player',
    );
    for (const value of [
      '//evil.test/sessions',
      'https://evil.test',
      '/sessions?offset=999',
      '/login',
      '/sessions\\evil',
      '/sessions#x',
    ]) {
      expect(resolveSessionReturnTo(value)).toBe('/sessions');
    }
  });
});

describe('操作サブページの復帰先', () => {
  it('募集詳細と元一覧の条件を維持する', () => {
    const id = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
    const list = '/recruitments?q=test';
    const href = sessionSubpageHref(
      'applications',
      id,
      `/recruitments/${id}`,
      new URLSearchParams({ returnTo: list }),
    );
    const nested =
      new URL(href, 'https://example.test').searchParams.get(
        'detailReturnTo',
      ) ?? undefined;
    expect(resolveSessionDetailReturnTo(nested, id)).toBe(
      `/recruitments/${id}?returnTo=${encodeURIComponent(list)}`,
    );
    expect(resolveSessionDetailReturnTo('https://evil.test', id)).toBe(
      `/sessions/${id}`,
    );
    expect(
      resolveSessionDetailReturnTo(
        `/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAW`,
        id,
      ),
    ).toBe(`/sessions/${id}`);
  });
});
