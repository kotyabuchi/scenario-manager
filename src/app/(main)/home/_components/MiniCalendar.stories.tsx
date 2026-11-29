import { userEvent, within } from '@storybook/test';

import { mockCalendarDates, mockHomeDate } from './_mocks';
import { MiniCalendar } from './MiniCalendar';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';
import { css } from '@/styled-system/css';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Home/ホーム/Components/MiniCalendar',
  component: MiniCalendar,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  args: {
    today: mockHomeDate,
    sessionDates: mockCalendarDates,
  },
  decorators: [
    (Story) => (
      <div className={css({ maxW: 'sidePanelWidth', mx: 'auto' })}>
        <BrowsePanel layout="filter">
          <Story />
        </BrowsePanel>
      </div>
    ),
  ],
} satisfies Meta<typeof MiniCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 開催日程のあるカレンダー */
export const Default: Story = {};

export const PreviousMonth: Story = {
  name: '取得範囲の最初の月',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '前の月' }));
  },
};

export const NextMonth: Story = {
  name: '取得範囲の最後の月',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '次の月' }));
  },
};

export const LoadError: Story = {
  name: '読み込み失敗',
  args: { sessionDates: null },
};

/** 開催日程のないカレンダー */
export const Empty: Story = {
  args: {
    sessionDates: [],
  },
};
