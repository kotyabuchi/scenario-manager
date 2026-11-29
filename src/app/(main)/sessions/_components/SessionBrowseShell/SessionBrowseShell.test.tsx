// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { useEffect } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { Provider } from 'jotai';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SessionPagePanel } from '../SessionPagePanel';
import { useSessionDetailScrollRef } from './DetailScrollContext';
import { SessionBrowseShell } from './SessionBrowseShell';

import { twoPaneStyles } from '@/components/blocks/TwoPaneLayout';

import type { MouseEvent } from 'react';

const LIST_PATH = '/recruitments';
const FIRST_SESSION_ID = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const FIRST_DETAIL_PATH = `${LIST_PATH}/${FIRST_SESSION_ID}`;
const SECOND_DETAIL_PATH = `${LIST_PATH}/01ARZ3NDEKTSV4RRFFQ69G5FAW`;

vi.mock('next/navigation', () => ({
  usePathname: () => window.location.pathname,
}));

beforeEach(() => {
  window.history.replaceState({}, '', LIST_PATH);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 1200, 0),
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  window.history.replaceState({}, '', '/');
});

const preventNavigation = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();
};

const returnCard = (
  <a href={`${FIRST_DETAIL_PATH}?q=abc`} onClick={preventNavigation}>
    港町の募集
  </a>
);

const DetailScrollRefProbe = ({
  onRead,
}: {
  onRead: (node: HTMLElement | null | undefined) => void;
}) => {
  const scrollRef = useSessionDetailScrollRef();
  useEffect(() => onRead(scrollRef?.current), [onRead, scrollRef]);
  return null;
};

describe('SessionBrowseShell', () => {
  it('一覧ルートでは一覧の領域と h1 が表示される', () => {
    render(
      <SessionBrowseShell
        basePath={LIST_PATH}
        list={<SessionPagePanel title="募集" />}
      >
        {null}
      </SessionBrowseShell>,
    );

    const listPane = screen.getByRole('region', { name: 'セッション一覧' });
    expect(
      within(listPane).getByRole('heading', { name: '募集', level: 1 }),
    ).toBeVisible();
    expect(
      screen.queryByRole('region', { name: 'セッション詳細' }),
    ).not.toBeInTheDocument();
  });

  it('詳細を直開きすると一覧と詳細の領域が表示され、スライドしない', () => {
    window.history.replaceState({}, '', FIRST_DETAIL_PATH);
    render(
      <SessionBrowseShell
        basePath={LIST_PATH}
        list={<SessionPagePanel title="募集" />}
      >
        <h1>星降る夜の約束</h1>
      </SessionBrowseShell>,
    );

    const listPane = screen.getByRole('region', { name: 'セッション一覧' });
    const detailPane = screen.getByRole('region', { name: 'セッション詳細' });
    expect(
      within(listPane).getByRole('heading', { name: '募集', level: 2 }),
    ).toBeVisible();
    expect(
      within(detailPane).getByRole('heading', {
        name: '星降る夜の約束',
        level: 1,
      }),
    ).toBeVisible();
    expect(detailPane).not.toHaveClass(twoPaneStyles.detailPaneSlideIn);
  });

  it('詳細の子要素にスクロール領域の ref を渡す', () => {
    window.history.replaceState({}, '', FIRST_DETAIL_PATH);
    const onRead = vi.fn();
    render(
      <SessionBrowseShell basePath={LIST_PATH} list={null}>
        <DetailScrollRefProbe onRead={onRead} />
      </SessionBrowseShell>,
    );

    expect(onRead).toHaveBeenCalledWith(
      screen.getByRole('region', { name: 'セッション詳細' }),
    );
  });

  it('履歴の詳細ルートでは履歴の一覧と詳細の両方を表示する', () => {
    const historyPath = '/sessions/history';
    window.history.replaceState(
      {},
      '',
      `${historyPath}/01ARZ3NDEKTSV4RRFFQ69G5FAV`,
    );
    render(
      <SessionBrowseShell
        basePath={historyPath}
        list={<SessionPagePanel title="セッション履歴" />}
      >
        <h1>星降る夜の約束</h1>
      </SessionBrowseShell>,
    );

    const listPane = screen.getByRole('region', { name: 'セッション一覧' });
    const detailPane = screen.getByRole('region', { name: 'セッション詳細' });
    expect(
      within(listPane).getByRole('heading', {
        name: 'セッション履歴',
        level: 2,
      }),
    ).toBeVisible();
    expect(
      within(detailPane).getByRole('heading', {
        name: '星降る夜の約束',
        level: 1,
      }),
    ).toBeVisible();
  });

  it('一覧から詳細へ遷移すると、一覧の要素を保持して詳細をスライドする', () => {
    const list = <p>募集の検索結果</p>;
    const { rerender } = render(
      <SessionBrowseShell basePath={LIST_PATH} list={list}>
        {null}
      </SessionBrowseShell>,
    );
    const listPane = screen.getByRole('region', { name: 'セッション一覧' });
    const result = within(listPane).getByText('募集の検索結果');

    window.history.replaceState({}, '', FIRST_DETAIL_PATH);
    rerender(
      <SessionBrowseShell basePath={LIST_PATH} list={list}>
        <h1>星降る夜の約束</h1>
      </SessionBrowseShell>,
    );

    expect(screen.getByRole('region', { name: 'セッション一覧' })).toBe(
      listPane,
    );
    expect(within(listPane).getByText('募集の検索結果')).toBe(result);
    expect(screen.getByRole('region', { name: 'セッション詳細' })).toHaveClass(
      twoPaneStyles.detailPaneSlideIn,
    );
  });

  it('ID の形式が正しくない URL でも詳細ペイン内に 404 を表示する', () => {
    window.history.replaceState({}, '', `${LIST_PATH}/invalid-id`);
    render(
      <SessionBrowseShell basePath={LIST_PATH} list={<p>募集の検索結果</p>}>
        <h1>ページが見つかりません</h1>
      </SessionBrowseShell>,
    );

    expect(
      screen.getByRole('region', { name: 'セッション詳細' }),
    ).toHaveTextContent('ページが見つかりません');
  });

  it('リンクの検索条件で一覧に戻ると、パネル内のスクロール位置と最後に開いたカードを復元する', () => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame'],
    });
    window.history.replaceState({}, '', `${LIST_PATH}?q=変更前`);
    const list = (
      <SessionPagePanel title="募集">
        <ul>
          <li>
            <a href={`${FIRST_DETAIL_PATH}?q=港町`} onClick={preventNavigation}>
              港町の募集1
            </a>
          </li>
          <li>
            <a
              href={`${SECOND_DETAIL_PATH}?q=港町`}
              onClick={preventNavigation}
            >
              港町の募集2
            </a>
          </li>
        </ul>
      </SessionPagePanel>
    );
    const view = (detailTitle?: string) => (
      <SessionBrowseShell basePath={LIST_PATH} list={list}>
        {detailTitle ? <h1>{detailTitle}</h1> : null}
      </SessionBrowseShell>
    );
    const { rerender } = render(view(), { wrapper: Provider });
    const listPane = screen.getByRole('region', { name: 'セッション一覧' });
    const firstCard = within(listPane).getByRole('link', {
      name: '港町の募集1',
    });
    const secondCard = within(listPane).getByRole('link', {
      name: '港町の募集2',
    });
    const viewport = listPane.querySelector<HTMLElement>(
      '[data-can-scroll-down]',
    );
    if (!viewport) throw new Error('募集のスクロール領域が見つかりません');
    listPane.style.overflowY = 'auto';
    viewport.style.overflowY = 'auto';
    viewport.scrollTop = 240;
    fireEvent.click(firstCard);

    window.history.replaceState({}, '', `${FIRST_DETAIL_PATH}?q=港町`);
    rerender(view('港町の募集1'));
    viewport.scrollTop = 720;
    fireEvent.click(secondCard);
    window.history.replaceState({}, '', `${SECOND_DETAIL_PATH}?q=港町`);
    rerender(view('港町の募集2'));

    window.history.replaceState({}, '', `${LIST_PATH}?q=港町`);
    rerender(view());
    act(() => vi.advanceTimersToNextFrame());

    expect(viewport.scrollTop).toBe(240);
    expect(listPane.scrollTop).toBe(0);
    expect(secondCard).toHaveFocus();
  });

  it('操作ページから一覧に戻ると、追加取得したカードを待って位置とフォーカスを復元する', () => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame'],
    });
    window.history.replaceState({}, '', `${LIST_PATH}?q=before`);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(240);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { rerender } = render(
      <SessionBrowseShell basePath={LIST_PATH} list={returnCard}>
        {null}
      </SessionBrowseShell>,
      { wrapper: Provider },
    );
    fireEvent.click(screen.getByRole('link', { name: '港町の募集' }));

    window.history.replaceState(
      {},
      '',
      `/sessions/${FIRST_SESSION_ID}/applications`,
    );
    rerender(<p>申請管理</p>);
    window.history.replaceState({}, '', `${LIST_PATH}?q=abc`);
    rerender(
      <SessionBrowseShell basePath={LIST_PATH} list={<p>読み込み中</p>}>
        {null}
      </SessionBrowseShell>,
    );
    act(() => vi.advanceTimersToNextFrame());
    expect(scrollTo).not.toHaveBeenCalled();

    rerender(
      <SessionBrowseShell basePath={LIST_PATH} list={returnCard}>
        {null}
      </SessionBrowseShell>,
    );
    act(() => vi.advanceTimersToNextFrame());

    expect(scrollTo).toHaveBeenCalledWith({ top: 240, behavior: 'auto' });
    expect(screen.getByRole('link', { name: '港町の募集' })).toHaveFocus();
  });

  it('一覧に戻ったときに検索条件が変わっていれば保存位置を復元しない', () => {
    vi.useFakeTimers({
      toFake: ['requestAnimationFrame', 'cancelAnimationFrame'],
    });
    window.history.replaceState({}, '', `${LIST_PATH}?q=abc`);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const list = (
      <SessionBrowseShell basePath={LIST_PATH} list={returnCard}>
        {null}
      </SessionBrowseShell>
    );
    const { rerender } = render(list, { wrapper: Provider });
    fireEvent.click(screen.getByRole('link', { name: '港町の募集' }));

    window.history.replaceState({}, '', FIRST_DETAIL_PATH);
    rerender(
      <SessionBrowseShell basePath={LIST_PATH} list={returnCard}>
        <h1>港町の募集</h1>
      </SessionBrowseShell>,
    );
    window.history.replaceState({}, '', `${LIST_PATH}?q=other`);
    rerender(list);
    act(() => vi.advanceTimersToNextFrame());

    expect(scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: '港町の募集' })).not.toHaveFocus();
  });
});
