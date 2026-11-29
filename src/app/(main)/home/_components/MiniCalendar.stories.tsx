import { sidebarStory } from '../styles';
import { mockCalendarDates, mockHomeDate } from './_mocks';
import { MiniCalendar } from './MiniCalendar';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';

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
      <div className={sidebarStory}>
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

/** 開催日程のないカレンダー */
export const Empty: Story = {
  args: {
    sessionDates: [],
  },
};
