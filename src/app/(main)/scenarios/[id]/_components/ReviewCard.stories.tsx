import { fn } from '@storybook/test';

import { ReviewCard } from './ReviewCard';
import { reviewFixtures } from './ScenarioDetailPanel/fixtures';

import type { Meta, StoryObj } from '@storybook/react';

const [review] = reviewFixtures;
if (!review) {
  throw new Error('レビューの例が必要です');
}

const meta = {
  title: 'Pages/Scenarios/詳細/Components/ReviewCard',
  component: ReviewCard,
  args: {
    review,
    isOwner: false,
    isHidden: false,
    isSpoilerExpanded: false,
    onToggleSpoiler: fn(),
    onHide: fn(),
    onShow: fn(),
  },
} satisfies Meta<typeof ReviewCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };
