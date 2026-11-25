import { expect, userEvent, within } from '@storybook/test';
import { INITIAL_VIEWPORTS } from 'storybook/viewport';

import { SideMenu } from './SideMenu';

import { AuthPromptProvider } from '@/components/blocks/AuthPrompt';
import { AuthProvider } from '@/context';

import type { Decorator, Meta, StoryObj } from '@storybook/react';
import type { AuthUser } from '@/context/auth-context';

// SideMenu は PC専用（lg以上）。スマホ等の狭い画面でも確認できるよう、
// 既定でデスクトップ幅のビューポートで描画する。
const desktopViewports = {
  desktop: {
    name: 'Desktop',
    styles: { width: '1280px', height: '900px' },
    type: 'desktop' as const,
  },
  ...INITIAL_VIEWPORTS,
};

const mockUser: AuthUser = {
  userId: 'u_1',
  discordId: 'd_1',
  nickname: 'はるか',
  avatar: null,
  role: 'MEMBER',
};

const withAuth =
  (user: AuthUser | null): Decorator =>
  (Story) => (
    <AuthProvider initialUser={user} initialDiscordMeta={null}>
      <AuthPromptProvider>
        <Story />
      </AuthPromptProvider>
    </AuthProvider>
  );

const meta = {
  title: 'Blocks/SideMenu',
  component: SideMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    viewport: { options: desktopViewports },
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/scenarios' },
    },
  },
  globals: {
    viewport: { value: 'desktop', isRotated: false },
  },
  decorators: [
    // 実画面と同じく、外枠の余白の内側に置く（展開時はこの面の上に重なる）
    (Story) => (
      <div
        style={{
          display: 'flex',
          gap: '24px',
          minHeight: '100dvh',
          padding: '24px',
          background: 'var(--colors-bg-page)',
        }}
      >
        <Story />
        <p style={{ margin: 0, color: 'var(--colors-text-secondary)' }}>
          メイン領域（展開したメニューはこの上に重なる）
        </p>
      </div>
    ),
  ],
} satisfies Meta<typeof SideMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 閉じた状態（アイコンだけの列）。未ログインのためシナリオ登録は出ない。 */
export const LoggedOut: Story = {
  decorators: [withAuth(null)],
};

/** ログイン済み。下端にシナリオ登録が加わる。 */
export const LoggedIn: Story = {
  decorators: [withAuth(mockUser)],
};

/**
 * 展開状態。ホバーと同じ展開を、キーボードフォーカス（:focus-visible を含む間は展開）で再現する。
 */
export const ExpandedByKeyboard: Story = {
  decorators: [withAuth(mockUser)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const scenario = canvas.getByRole('link', { name: 'シナリオ' });
    scenario.focus();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: '募集' })).toHaveFocus();
  },
};

/** セッション画面を現在地として表示する。 */
export const ActiveSessions: Story = {
  decorators: [withAuth(mockUser)],
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/sessions' } },
  },
};
