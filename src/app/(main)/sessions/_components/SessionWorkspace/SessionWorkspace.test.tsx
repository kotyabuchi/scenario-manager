import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { SessionListSessionProvider } from '../SessionListSession';
import { SessionWorkspace } from './SessionWorkspace';

const navigation = vi.hoisted(() => ({ pathname: '/recruitments' }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));
const id = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const card = (
  <a
    href={`/recruitments/${id}?returnTo=${encodeURIComponent('/recruitments?q=abc')}`}
    onClick={(event) => event.preventDefault()}
  >
    募集カード
  </a>
);
const view = (
  basePath: '/sessions' | '/recruitments',
  children: React.ReactNode,
) => (
  <SessionListSessionProvider>
    <SessionWorkspace basePath={basePath} detail={null}>
      {children}
    </SessionWorkspace>
  </SessionListSessionProvider>
);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SessionWorkspaceの一覧復帰', () => {
  it('別layoutの操作ページを経由しても元の条件なら位置とカードに戻る', () => {
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=abc');
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(240);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callback(0);
      return 1;
    });
    const { rerender } = render(view('/recruitments', card));
    fireEvent.click(screen.getByRole('link', { name: '募集カード' }));
    navigation.pathname = `/sessions/${id}/applications`;
    window.history.replaceState({}, '', navigation.pathname);
    rerender(view('/sessions', <p>申請管理</p>));
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=abc');
    rerender(view('/recruitments', card));
    expect(scrollTo).toHaveBeenCalledWith({ top: 240, behavior: 'auto' });
    expect(screen.getByRole('link', { name: '募集カード' })).toHaveFocus();
  });

  it('検索条件が変わった場合は古い位置やフォーカスを復元しない', () => {
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=abc');
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { rerender } = render(view('/recruitments', card));
    fireEvent.click(screen.getByRole('link', { name: '募集カード' }));
    navigation.pathname = `/sessions/${id}/applications`;
    window.history.replaceState({}, '', navigation.pathname);
    rerender(view('/sessions', <p>申請管理</p>));
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=other');
    rerender(view('/recruitments', card));
    expect(scrollTo).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: '募集カード' })).not.toHaveFocus();
  });

  it('追加取得したカードの再描画を待って復元する', () => {
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=abc');
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(240);
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const callbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      callbacks.push(callback);
      return callbacks.length;
    });
    const { rerender } = render(view('/recruitments', card));
    fireEvent.click(screen.getByRole('link', { name: '募集カード' }));
    navigation.pathname = `/sessions/${id}/applications`;
    window.history.replaceState({}, '', navigation.pathname);
    rerender(view('/sessions', <p>申請管理</p>));
    navigation.pathname = '/recruitments';
    window.history.replaceState({}, '', '/recruitments?q=abc');
    rerender(view('/recruitments', <p>読み込み中</p>));
    act(() => callbacks.shift()?.(0));
    expect(scrollTo).not.toHaveBeenCalled();
    rerender(view('/recruitments', card));
    act(() => callbacks.shift()?.(0));
    expect(scrollTo).toHaveBeenCalledWith({ top: 240, behavior: 'auto' });
    expect(screen.getByRole('link', { name: '募集カード' })).toHaveFocus();
  });
});
