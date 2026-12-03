import { fn, userEvent, within } from '@storybook/test';

import { SignupModal } from './SignupModal';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Blocks/SignupModal',
  component: SignupModal,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  args: {
    onSubmit: fn(async () => true),
    onComplete: fn(),
  },
} satisfies Meta<typeof SignupModal>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Step 1: 基本情報入力（デフォルト）
 */
export const Step1Default: Story = {
  name: '手順1',
  args: {
    isOpen: true,
    defaultUserName: 'taro_trpg',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
  },
};

/**
 * Step 1: バリデーションエラー状態
 */
export const Step1WithErrors: Story = {
  name: '手順1・エラーあり',
  args: {
    isOpen: true,
    defaultUserName: '',
    defaultNickname: '',
    avatarUrl: '/storybook/avatar-ren.jpg',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.ownerDocument.body);
    const nextButton = canvas.getByRole('button', { name: /次へ/i });
    await userEvent.click(nextButton);
  },
};

/**
 * Step 1: ユーザー名チェック中
 */
export const Step1Checking: Story = {
  name: '手順1・確認中',
  args: {
    isOpen: true,
    defaultUserName: 'checking_name',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
    isCheckingUserName: true,
  },
};

/**
 * Step 1: ユーザー名使用可能
 */
export const Step1Available: Story = {
  name: '手順1・使える',
  args: {
    isOpen: true,
    defaultUserName: 'unique_name',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
    userNameAvailable: true,
  },
};

/**
 * Step 1: ユーザー名使用済み
 */
export const Step1Taken: Story = {
  name: '手順1・使用済み',
  args: {
    isOpen: true,
    defaultUserName: 'existing_user',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
    userNameAvailable: false,
  },
};

/**
 * Step 2: 追加情報入力
 */
export const Step2Default: Story = {
  name: '手順2',
  args: {
    isOpen: true,
    initialStep: 2,
    defaultUserName: 'taro_trpg',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
  },
};

/**
 * Step 2: 入力済み状態
 */
export const Step2Filled: Story = {
  name: '手順2・入力済み',
  args: {
    isOpen: true,
    initialStep: 2,
    defaultUserName: 'taro_trpg',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
    defaultBio: 'TRPGが大好きです。CoC7版をメインに遊んでいます。',
    defaultFavoriteSystems: ['coc7', 'dnd5e'],
    defaultFavoriteScenarios: '狂気山脈、悪霊の家',
  },
};

/**
 * 送信中状態
 */
export const Submitting: Story = {
  name: '送信中',
  args: {
    isOpen: true,
    initialStep: 2,
    defaultUserName: 'taro_trpg',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
    isSubmitting: true,
  },
};

/**
 * 登録完了画面
 */
export const Completion: Story = {
  name: '登録完了',
  args: {
    isOpen: true,
    initialStep: 3,
    defaultUserName: 'taro_trpg',
    defaultNickname: '太郎',
    avatarUrl: '/storybook/avatar-ren.jpg',
  },
};

/**
 * 閉じた状態
 */
export const Closed: Story = {
  name: '閉じた状態',
  args: {
    isOpen: false,
  },
};
