import { Check } from '@phosphor-icons/react/ssr';

import { Badge } from './badge';

import { Flex, Stack } from '@/styled-system/jsx';

import type { Meta, StoryObj } from '@storybook/react';

const variants = [
  'success',
  'recruiting',
  'warning',
  'error',
  'neutral',
  'muted',
  'subtle',
] as const;
const sizes = ['xs', 'sm', 'md'] as const;

const meta = {
  title: 'Elements/Badge',
  component: Badge,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
  argTypes: {
    variant: {
      control: 'select',
      options: [...variants],
    },
    size: { control: 'inline-radio', options: [...sizes] },
    showDot: {
      control: 'boolean',
    },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * デフォルト状態（neutral）
 */
export const Default: Story = {
  args: {
    children: 'Draft',
  },
};

/**
 * Success（公開中、完了）
 */
export const Success: Story = {
  args: {
    variant: 'success',
    children: 'Active',
  },
};

/**
 * Recruiting（募集中）
 */
export const Recruiting: Story = {
  args: {
    variant: 'recruiting',
    children: '募集中',
  },
};

/**
 * Warning（保留中、準備中）
 */
export const Warning: Story = {
  args: {
    variant: 'warning',
    children: 'Pending',
  },
};

/**
 * Error（エラー、中止）
 */
export const ErrorVariant: Story = {
  name: 'Error',
  args: {
    variant: 'error',
    children: 'Error',
  },
};

/**
 * Neutral（下書き、非公開）
 */
export const Neutral: Story = {
  args: {
    variant: 'neutral',
    children: 'Draft',
  },
};

/**
 * ドット付き
 */
export const WithDot: Story = {
  args: {
    variant: 'success',
    children: 'Active',
    showDot: true,
  },
};

/**
 * アイコン付き（承認済みなど）
 */
export const WithIcon: Story = {
  args: {
    variant: 'success',
    children: '承認済み',
    icon: <Check size={14} weight="bold" aria-hidden="true" />,
  },
};

/** 各サイズと全色の組み合わせを確認する。 */
export const SizesAndVariants: Story = {
  args: { children: 'ラベル' },
  render: () => (
    <Stack gap="2">
      {sizes.map((size) => (
        <Flex key={size} gap="2" alignItems="center" flexWrap="wrap">
          <span>{size}</span>
          {variants.map((variant) => (
            <Badge key={variant} size={size} variant={variant}>
              {variant}
            </Badge>
          ))}
        </Flex>
      ))}
    </Stack>
  ),
};

/**
 * セッション状態の実用例
 *
 * 募集中=recruiting / 参加予定=success / 締切間近=warning / 完了=success
 */
export const SessionStatuses: Story = {
  args: {
    children: 'セッション状態',
  },
  render: () => (
    <Flex gap="2" flexWrap="wrap">
      <Badge variant="recruiting">募集中</Badge>
      <Badge variant="success">参加予定</Badge>
      <Badge variant="warning">締切間近</Badge>
      <Badge variant="success">完了</Badge>
    </Flex>
  ),
};
