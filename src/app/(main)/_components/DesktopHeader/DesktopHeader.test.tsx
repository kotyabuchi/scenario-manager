import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DesktopHeader } from './DesktopHeader';

import type { AuthContextType } from '@/context/auth-context';

const mockPathname = vi.fn(() => '/scenarios');
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname(),
}));

const loggedOutAuth: AuthContextType = {
  user: null,
  discordMeta: null,
  isLoading: false,
  isAuthenticated: false,
  isNewUser: false,
  setUser: vi.fn(),
  clearUser: vi.fn(),
};

const loggedInAuth: AuthContextType = {
  ...loggedOutAuth,
  user: {
    userId: 'u_1',
    discordId: 'd_1',
    nickname: 'はるか',
    avatar: null,
    role: 'MEMBER',
  },
  isAuthenticated: true,
};

const mockUseAuth = vi.fn<() => AuthContextType>(() => loggedOutAuth);
vi.mock('@/context', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockLogin = vi.fn();
vi.mock('@/hooks/useDiscordAuth', () => ({
  useDiscordAuth: () => ({ login: mockLogin }),
}));

describe('DesktopHeader', () => {
  beforeEach(() => {
    mockPathname.mockReturnValue('/scenarios');
    mockUseAuth.mockReturnValue(loggedOutAuth);
    mockLogin.mockClear();
  });

  it('header 要素に現在のセクション名だけを出し、サービス名は出さない', () => {
    mockPathname.mockReturnValue('/scenarios/01HKEEPER00000000000000001');
    render(<DesktopHeader onLogout={vi.fn()} />);
    const banner = screen.getByRole('banner');
    expect(within(banner).getByText('シナリオ')).toBeVisible();
    expect(banner).not.toHaveTextContent('シナプレ管理くん');
  });

  it('ナビ項目に無いページではタイトルを出さない', () => {
    mockPathname.mockReturnValue('/profile');
    render(<DesktopHeader onLogout={vi.fn()} />);
    const banner = screen.getByRole('banner');
    expect(banner).not.toHaveTextContent('シナプレ管理くん');
    expect(within(banner).queryByText('シナリオ')).not.toBeInTheDocument();
  });

  it.each([
    '/feedback',
    '/feedback/example',
  ])('%s ではフィードバックの画面名を出す', (pathname) => {
    mockPathname.mockReturnValue(pathname);
    render(<DesktopHeader onLogout={vi.fn()} />);
    expect(
      within(screen.getByRole('banner')).getByText('フィードバック'),
    ).toBeVisible();
  });

  it.each([
    ['/sessions', true, 1],
    ['/sessions/new', true, 0],
    ['/scenarios', true, 0],
    ['/sessions', false, 0],
  ])('%s（ログイン %s）では作成リンクを %i 個出す', (pathname, isLoggedIn, count) => {
    mockPathname.mockReturnValue(pathname);
    mockUseAuth.mockReturnValue(isLoggedIn ? loggedInAuth : loggedOutAuth);
    render(<DesktopHeader onLogout={vi.fn()} />);
    const links = screen.queryAllByRole('link', { name: 'セッションを作成' });
    expect(links).toHaveLength(count);
    for (const link of links) {
      expect(link).toHaveAttribute('href', '/sessions/new');
    }
  });

  describe('未ログイン時', () => {
    it('ログインボタンを出し、押すとログインを始める', async () => {
      const user = userEvent.setup();
      render(<DesktopHeader onLogout={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: 'ログイン' }));
      expect(mockLogin).toHaveBeenCalledTimes(1);
      expect(
        screen.queryByRole('button', { name: /ユーザーメニュー/ }),
      ).not.toBeInTheDocument();
    });
  });

  describe('ログイン時', () => {
    beforeEach(() => {
      mockUseAuth.mockReturnValue(loggedInAuth);
    });

    it('ログインボタンの代わりにユーザーメニューのアバターを出す', () => {
      render(<DesktopHeader onLogout={vi.fn()} />);
      expect(
        screen.getByRole('button', { name: 'ユーザーメニュー: はるか' }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'ログイン' }),
      ).not.toBeInTheDocument();
    });

    it('アバターを押すとマイページとログアウトのメニューが開く', async () => {
      const user = userEvent.setup();
      render(<DesktopHeader onLogout={vi.fn()} />);
      await user.click(
        screen.getByRole('button', { name: 'ユーザーメニュー: はるか' }),
      );
      expect(
        await screen.findByRole('menuitem', { name: 'マイページ' }),
      ).toHaveAttribute('href', '/profile');
      expect(
        screen.getByRole('menuitem', { name: 'ログアウト' }),
      ).toBeInTheDocument();
    });

    it('ログアウトを選ぶとログアウト処理を呼ぶ', async () => {
      const onLogout = vi.fn(async () => {});
      const user = userEvent.setup();
      render(<DesktopHeader onLogout={onLogout} />);
      await user.click(
        screen.getByRole('button', { name: 'ユーザーメニュー: はるか' }),
      );
      await user.click(
        await screen.findByRole('menuitem', { name: 'ログアウト' }),
      );
      expect(onLogout).toHaveBeenCalledTimes(1);
    });
  });
});
