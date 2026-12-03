import { PlayHistoryRowSkeleton } from './PlayHistoryRowSkeleton';
import * as styles from './styles';

import { SkeletonStatus } from '@/components/elements/skeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Users/詳細/Components/PlayHistoryRowSkeleton',
  component: PlayHistoryRowSkeleton,
  decorators: [
    (Story) => (
      <SkeletonStatus label="セッション履歴を読み込み中">
        <div className={styles.detail_article}>
          <ul className={styles.history_list}>
            <Story />
          </ul>
        </div>
      </SkeletonStatus>
    ),
  ],
} satisfies Meta<typeof PlayHistoryRowSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };
