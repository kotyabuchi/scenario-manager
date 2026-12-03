import { Avatar } from './avatar';
import * as styles from './styles';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Elements/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    size: {
      control: 'select',
      options: ['xs', 'sm', 'md', 'md-plus', 'lg', 'xl', '2xl'],
    },
    shape: {
      control: 'select',
      options: ['circle', 'square'],
    },
    tone: {
      control: 'select',
      options: ['primary', 'neutral'],
    },
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * デフォルト状態（フォールバック表示）
 */
export const Default: Story = {
  args: {},
};

/**
 * 画像あり
 */
export const WithImage: Story = {
  args: {
    src: '/storybook/avatar-haruka.jpg',
    alt: 'ユーザーアバター',
  },
};

/**
 * フォールバック（画像なし）
 */
export const WithFallback: Story = {
  args: {
    alt: 'ユーザーアバター',
  },
};

/**
 * サイズ: xs（24px）
 */
export const SizeXs: Story = {
  args: {
    size: 'xs',
  },
};

/**
 * サイズ: sm（28px）
 */
export const SizeSm: Story = {
  args: {
    size: 'sm',
  },
};

/**
 * サイズ: md（36px、デフォルト）
 */
export const SizeMd: Story = {
  args: {
    size: 'md',
  },
};

/**
 * サイズ: lg（44px）
 */
export const SizeLg: Story = {
  args: {
    size: 'lg',
  },
};

/**
 * サイズ: xl（64px）
 */
export const SizeXl: Story = {
  args: {
    size: 'xl',
  },
};

export const Size2Xl: Story = {
  args: { size: '2xl' },
};

/**
 * 2つの形と5段のサイズをイニシャルで比較する。
 */
export const ShapesAndSizes: Story = {
  render: () => (
    <div className={styles.avatarStory_grid}>
      <div className={styles.avatarStory_row}>
        <Avatar shape="circle" size="xs" initial="あ" />
        <Avatar shape="circle" size="sm" initial="あ" />
        <Avatar shape="circle" size="md" initial="あ" />
        <Avatar shape="circle" size="lg" initial="あ" />
        <Avatar shape="circle" size="xl" initial="あ" />
      </div>
      <div className={styles.avatarStory_row}>
        <Avatar shape="square" size="xs" initial="あ" />
        <Avatar shape="square" size="sm" initial="あ" />
        <Avatar shape="square" size="md" initial="あ" />
        <Avatar shape="square" size="lg" initial="あ" />
        <Avatar shape="square" size="xl" initial="あ" />
      </div>
    </div>
  ),
};

/**
 * カスタムフォールバック
 */
export const CustomFallback: Story = {
  args: {
    fallback: <span>AB</span>,
  },
};
