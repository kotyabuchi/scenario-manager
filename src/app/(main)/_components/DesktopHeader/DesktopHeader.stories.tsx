import { expect, fn, userEvent, within } from '@storybook/test';

import { DesktopHeader } from './DesktopHeader';

import { AuthProvider } from '@/context';

import type { Decorator, Meta, StoryObj } from '@storybook/react';
import type { AuthUser } from '@/context/auth-context';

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
      <Story />
    </AuthProvider>
  );

// PC（lg以上）専用。背景の上に直接置かれる見た目を確認する
const meta = {
  title: 'Components/Layouts/DesktopHeader',
  component: DesktopHeader,
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    nextjs: { appDirectory: true, navigation: { pathname: '/scenarios' } },
  },
  args: { onLogout: fn(async () => {}) },
  decorators: [
    (Story) => (
      <div style={{ padding: '24px', background: 'var(--colors-bg-page)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DesktopHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** ログイン済み。右上にユーザーメニューのアバター。 */
export const SignedIn: Story = {
  decorators: [withAuth(mockUser)],
};

/** ユーザーメニューを開いた状態。 */
export const UserMenuOpen: Story = {
  decorators: [withAuth(mockUser)],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'ユーザーメニュー: はるか' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByRole('menuitem', { name: 'ログアウト' }),
    ).toBeVisible();
  },
};

/** 未ログイン。同じ位置にログインボタン。 */
export const Guest: Story = {
  decorators: [withAuth(null)],
};

/** ナビ項目に無いページ（セクション名なし）。 */
export const WithoutSection: Story = {
  decorators: [withAuth(mockUser)],
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: '/profile' } },
  },
};
