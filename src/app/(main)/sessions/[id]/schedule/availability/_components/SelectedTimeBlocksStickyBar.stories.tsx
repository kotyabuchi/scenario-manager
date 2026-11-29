import { SelectedTimeBlocksStickyBar } from './SelectedTimeBlocksStickyBar';
import * as styles from './styles';

import type { Meta, StoryObj } from '@storybook/react';
import type { AvailabilityTimeBlockInput } from '../interface';

const sampleTimeBlocks: AvailabilityTimeBlockInput[] = [
  {
    startAt: '2026-03-15T13:00:00.000Z',
    endAt: '2026-03-15T16:00:00.000Z',
  },
  {
    startAt: '2026-03-16T18:00:00.000Z',
    endAt: '2026-03-16T22:00:00.000Z',
  },
];

const meta = {
  title: 'Pages/Sessions/日程調整/Components/SelectedTimeBlocksStickyBar',
  component: SelectedTimeBlocksStickyBar,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div className={styles.storyCanvas}>
        <div className={styles.storyCanvas_content}>
          <Story />
        </div>
      </div>
    ),
  ],
  args: {
    primaryActionLabel: '提出を保存',
    minPlaytimeMinutes: 360,
  },
} satisfies Meta<typeof SelectedTimeBlocksStickyBar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: 'Default（選択済みブロックあり）',
  args: {
    timeBlocks: sampleTimeBlocks,
    cancelHref: '/sessions',
    statusText: '未保存の変更があります',
    sidebarToggleLabel: '他の人のスケジュール',
    sidebarOpen: false,
    primaryDisabled: false,
  },
};

export const Empty: Story = {
  name: 'Empty（タイムブロックなし）',
  args: {
    timeBlocks: [],
    primaryDisabled: true,
  },
};

export const SaveError: Story = {
  name: '保存に失敗',
  args: {
    ...Default.args,
    statusText: undefined,
    errorText: 'スケジュールを保存できませんでした。再度お試しください。',
  },
};

export const ConfirmError: Story = {
  name: '日程の確定に失敗',
  args: {
    ...Default.args,
    primaryActionLabel: '日程を確定',
    sidebarToggleLabel: 'おすすめ',
    statusText: undefined,
    errorText: '日程を確定できませんでした。再度お試しください。',
  },
};
