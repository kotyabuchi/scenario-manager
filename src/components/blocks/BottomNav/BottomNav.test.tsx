import { composeStories } from '@storybook/react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/scenarios',
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock('@/context', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({ isAuthenticated: false, isNewUser: false }),
}));

vi.mock('../AuthPrompt', () => ({
  AuthPromptProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuthPrompt: () => vi.fn(),
}));

vi.mock('@/hooks/useDiscordAuth', () => ({
  useDiscordAuth: () => ({ login: vi.fn() }),
}));

vi.mock('../FeedbackModal', () => ({ FeedbackModal: () => null }));
vi.mock('../ScenarioRegisterDialog', () => ({
  ScenarioRegisterDialog: () => null,
}));

import * as stories from './BottomNav.stories';

const { Default } = composeStories(stories);

describe('BottomNav', () => {
  it('現在のページを示すラベルと、未ログイン向けのメニューを表示する', async () => {
    const user = userEvent.setup();
    render(<Default />);

    const nav = screen.getByRole('navigation', {
      name: 'モバイルナビゲーション',
    });
    expect(within(nav).getByRole('link', { name: 'シナリオ' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await user.click(screen.getByRole('button', { name: 'メニューを開く' }));
    const actions = screen.getByRole('region', { name: 'クイック操作' });
    expect(within(actions).getAllByRole('button')).toHaveLength(5);
    expect(
      within(actions).getByRole('button', { name: 'ログイン' }),
    ).toBeInTheDocument();
  });

  it('Escapeでメニューを閉じ、再び開閉ボタンを操作できる', async () => {
    const user = userEvent.setup();
    render(<Default />);

    await user.click(screen.getByRole('button', { name: 'メニューを開く' }));
    await user.keyboard('{Escape}');

    expect(
      screen.queryByRole('region', { name: 'クイック操作' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'メニューを開く' }),
    ).toHaveAttribute('aria-expanded', 'false');
  });

  it('下スクロールで非表示になり、メニューを開くか上に戻ると表示する', async () => {
    const user = userEvent.setup();
    const originalY = window.scrollY;
    const scroll = (scrollY: number) =>
      fireEvent.scroll(window, { target: { scrollY } });

    try {
      render(<Default />);
      const wrapper = screen.getByRole('navigation', {
        name: 'モバイルナビゲーション',
      }).parentElement;
      expect(wrapper).toHaveAttribute('data-bottom-nav-visible', 'true');

      scroll(180);
      expect(wrapper).toHaveAttribute('data-bottom-nav-visible', 'false');

      await user.click(screen.getByRole('button', { name: 'メニューを開く' }));
      expect(wrapper).toHaveAttribute('data-bottom-nav-visible', 'true');
      await user.keyboard('{Escape}');
      expect(wrapper).toHaveAttribute('data-bottom-nav-visible', 'false');

      scroll(60);
      expect(wrapper).toHaveAttribute('data-bottom-nav-visible', 'true');
    } finally {
      scroll(originalY);
    }
  });
});
