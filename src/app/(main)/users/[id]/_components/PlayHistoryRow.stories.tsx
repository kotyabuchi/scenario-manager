import {
  cancelledPlayRecord,
  completedPlayRecord,
} from '../__mocks__/userDetail';
import { PlayHistoryRow } from './PlayHistoryRow';
import * as styles from './styles';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Users/詳細/Components/PlayHistoryRow',
  component: PlayHistoryRow,
  args: { record: completedPlayRecord },
  decorators: [
    (Story) => (
      <div className={styles.detail_article}>
        <ul className={styles.history_list}>
          <Story />
        </ul>
      </div>
    ),
  ],
} satisfies Meta<typeof PlayHistoryRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Completed: Story = { name: '完了' };
export const Cancelled: Story = {
  name: '中止',
  args: { record: cancelledPlayRecord },
};
export const Unscheduled: Story = {
  name: '開催日・所要時間なし',
  args: {
    record: { ...completedPlayRecord, startsAt: null, durationMinutes: null },
  },
};
