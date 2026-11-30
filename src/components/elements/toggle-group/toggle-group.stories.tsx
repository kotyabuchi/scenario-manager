import { useState } from 'react';
import {
  List,
  ListBullets,
  SquaresFour,
  Table,
} from '@phosphor-icons/react/ssr';

import { ToggleGroup } from './toggle-group';

import { css } from '@/styled-system/css';

import type { Meta, StoryObj } from '@storybook/react';
import type { ToggleItem } from './toggle-group';

const meta = {
  title: 'Elements/ToggleGroup',
  component: ToggleGroup,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

const defaultItems: ToggleItem[] = [
  { value: 'menu', item: <List size={20} />, label: 'メニュー表示' },
  { value: 'list', item: <ListBullets size={20} />, label: 'リスト表示' },
  { value: 'grid', item: <SquaresFour size={20} />, label: 'グリッド表示' },
  { value: 'table', item: <Table size={20} />, label: 'テーブル表示' },
];

const textItems: ToggleItem[] = [
  { value: 'menu', item: 'Menu', label: 'メニュー表示' },
  { value: 'list', item: 'List', label: 'リスト表示' },
  { value: 'grid', item: 'Grid', label: 'グリッド表示' },
  { value: 'table', item: 'Table', label: 'テーブル表示' },
];

/**
 * デフォルト（単一選択）
 */
export const Default: Story = {
  args: {
    items: defaultItems,
    defaultValue: 'menu',
  },
};

/**
 * デフォルト（単一選択,文字列）
 */
export const Text: Story = {
  args: {
    items: textItems,
    defaultValue: 'menu',
  },
};

/**
 * 複数選択
 */
export const Multiple: Story = {
  args: {
    items: defaultItems,
    defaultValue: ['menu', 'list'],
    multiple: true,
  },
};

/**
 * 無効状態
 */
export const Disabled: Story = {
  args: {
    items: defaultItems,
    defaultValue: 'menu',
    disabled: true,
  },
};

/**
 * 選択なし
 */
export const NoSelection: Story = {
  args: {
    items: defaultItems,
    defaultValue: '',
  },
};

/**
 * インタラクティブ
 */
export const Interactive: Story = {
  args: {
    items: defaultItems,
  },
  render: () => {
    const [value, setValue] = useState('menu');
    return (
      <div>
        <ToggleGroup
          value={value}
          onValueChange={(details) => setValue(details.value)}
          items={defaultItems}
        />
        <p className={css({ mt: '4', fontSize: 'sm', color: 'gray.500' })}>
          選択中: {value}
        </p>
      </div>
    );
  },
};

/**
 * 複数選択インタラクティブ
 */
export const MultipleInteractive: Story = {
  args: {
    items: defaultItems,
    multiple: true,
  },
  render: () => {
    const [value, setValue] = useState(['menu']);
    return (
      <div>
        <ToggleGroup
          value={value}
          onValueChange={(details) => setValue(details.value)}
          items={defaultItems}
          multiple
        />
        <p className={css({ mt: '4', fontSize: 'sm', color: 'gray.500' })}>
          選択中: {value.join(', ') || 'なし'}
        </p>
      </div>
    );
  },
};

/**
 *
 */
export const Wide: Story = {
  args: {
    items: textItems,
    defaultValue: 'menu',
    className: css({ width: '96' }),
  },
};

export const Wrapped: Story = {
  args: {
    variant: 'wrapped',
    items: textItems,
    defaultValue: 'menu',
    className: css({ width: '36' }),
  },
};
