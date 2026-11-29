import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SideMenu } from './SideMenu';

import type { AuthContextType } from '@/context/auth-context';

// Next.js navigation hooks をモック
const mockPathname = vi.fn(() => '/home');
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

// useAuth をモック（デフォルト: 未ログイン）
const mockUseAuth = vi.fn<() => AuthContextType>(() => loggedOutAuth);
vi.mock('@/context', () => ({
  useAuth: () => mockUseAuth(),
}));

const mockOpenAuthPrompt = vi.fn();
vi.mock('@/components/blocks/AuthPrompt', () => ({
  useAuthPrompt: () => mockOpenAuthPrompt,
}));

// ScenarioRegisterDialog をモック（Portal 回避）
vi.mock('@/components/blocks/ScenarioRegisterDialog', () => ({
  ScenarioRegisterDialog: ({ children }: { children: React.ReactNode }) =>
    children,
}));

describe('SideMenu', () => {
  beforeEach(() => {
    mockPathname.mockReturnValue('/home');
    mockUseAuth.mockReturnValue(loggedOutAuth);
    mockOpenAuthPrompt.mockClear();
  });

  describe('レンダリング', () => {
    it('メインナビゲーションの中にメインメニューの nav がある', () => {
      render(<SideMenu />);
      const aside = screen.getByRole('complementary', {
        name: 'メインナビゲーション',
      });
      expect(
        within(aside).getByRole('navigation', { name: 'メインメニュー' }),
      ).toBeInTheDocument();
    });

    it('ブランドタイルがホームへのリンクで、名前はサービス名になる', () => {
      render(<SideMenu />);
      const brand = screen.getByRole('link', { name: 'シナプレ管理くん' });
      expect(brand).toHaveAttribute('href', '/home');
      expect(brand.querySelector('svg')).not.toBeNull();
    });

    it('アイコンだけの列でも各リンクはラベルをアクセシブル名に持つ', () => {
      render(<SideMenu />);
      const expected: [string, string][] = [
        ['ホーム', '/home'],
        ['シナリオ', '/scenarios'],
        ['募集', '/recruitments'],
        ['セッション', '/sessions'],
        ['スケジュール', '/schedules'],
        ['ユーザー', '/users'],
      ];
      const nav = screen.getByRole('navigation', { name: 'メインメニュー' });
      for (const [name, href] of expected) {
        const link = within(nav).getByRole('link', { name });
        expect(link).toHaveAttribute('href', href);
        expect(link.querySelector('svg')).not.toBeNull();
      }
    });

    it('下のグループにフィードバックとサービスについてへのリンクがある', () => {
      render(<SideMenu />);
      const feedback = screen.getByRole('link', { name: 'フィードバック' });
      expect(feedback).toHaveAttribute('href', '/feedback');
      expect(feedback.querySelector('svg')).not.toBeNull();
      expect(
        within(
          screen.getByRole('navigation', { name: 'メインメニュー' }),
        ).queryByRole('link', { name: 'フィードバック' }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'サービスについて' }),
      ).toHaveAttribute('href', '/about');
    });

    it('開閉トグルとユーザー情報・ログインボタンを持たない', () => {
      render(<SideMenu />);
      expect(
        screen.queryByRole('button', { name: /サイドメニュー/ }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: 'ログイン' }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('link', { name: /プロフィール/ }),
      ).not.toBeInTheDocument();
    });
  });

  describe('アクティブ状態', () => {
    it('現在パスのリンクに aria-current=page が付く', () => {
      mockPathname.mockReturnValue('/scenarios');
      render(<SideMenu />);
      expect(screen.getByRole('link', { name: 'シナリオ' })).toHaveAttribute(
        'aria-current',
        'page',
      );
      expect(screen.getByRole('link', { name: 'ホーム' })).not.toHaveAttribute(
        'aria-current',
      );
    });

    it('詳細ルートでも親の項目だけが現在地になる', () => {
      mockPathname.mockReturnValue('/recruitments/example');
      render(<SideMenu />);
      const current = screen.getAllByRole('link', { current: 'page' });
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveAccessibleName('募集');
    });

    it.each([
      '/feedback',
      '/feedback/example',
    ])('%s ではフィードバックだけが現在地になる', (pathname) => {
      mockPathname.mockReturnValue(pathname);
      render(<SideMenu />);
      const current = screen.getAllByRole('link', { current: 'page' });
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveAccessibleName('フィードバック');
    });

    it('パスの先頭が似ている別ルートを現在地にしない', () => {
      mockPathname.mockReturnValue('/scenarios-archive');
      render(<SideMenu />);
      expect(screen.queryByRole('link', { current: 'page' })).toBeNull();
    });
  });

  describe('未ログイン時', () => {
    it('シナリオ登録の導線を表示しない', () => {
      render(<SideMenu />);
      expect(
        screen.queryByRole('button', { name: 'シナリオを登録' }),
      ).not.toBeInTheDocument();
    });

    it('ホームを開こうとするとログインを促す', async () => {
      const user = userEvent.setup();
      render(<SideMenu />);
      await user.click(screen.getByRole('link', { name: 'ホーム' }));
      expect(mockOpenAuthPrompt).toHaveBeenCalledWith({
        message: 'ホームを見るにはログインが必要です。',
        returnTo: '/home',
      });
    });
  });

  describe('ログイン時', () => {
    it('下端にシナリオ登録のボタンが表示される', () => {
      mockUseAuth.mockReturnValue(loggedInAuth);
      render(<SideMenu />);
      expect(
        screen.getByRole('button', { name: 'シナリオを登録' }),
      ).toBeInTheDocument();
    });
  });
});
