import { PageStoryFrame } from '../../../../.storybook/components/PageStoryFrame';
import { mockFeedbackList } from './_components/_mocks';
import { FeedbackContent } from './_components/FeedbackContent';
import { NewFeedbackButton } from './_components/NewFeedbackButton';
import * as pageStyles from './styles';

import { PageHeader } from '@/components/blocks/PageHeader/PageHeader';

import type { Meta, StoryObj } from '@storybook/react';

// 実画面の検索・絞り込み・並び替え・追加読み込みを、固定データで再現する。
const fetchFeedbacks: typeof fetch = async (input) => {
  const url = new URL(String(input), 'http://storybook.local');
  const category = url.searchParams.get('category');
  const query = (url.searchParams.get('q') ?? '').toLowerCase();
  const statuses = url.searchParams.get('statuses')?.split(',');
  const filtered = mockFeedbackList.filter(
    (feedback) =>
      (!category || feedback.category === category) &&
      (!query ||
        `${feedback.title} ${feedback.description}`
          .toLowerCase()
          .includes(query)) &&
      (url.searchParams.get('mine') !== 'true' ||
        feedback.userId === 'user-1') &&
      (!statuses || statuses.includes(feedback.status)),
  );
  const sort = url.searchParams.get('sort');
  filtered.sort((a, b) =>
    sort === 'newest'
      ? b.createdAt.localeCompare(a.createdAt)
      : sort === 'comments'
        ? b.commentCount - a.commentCount
        : b.voteCount - a.voteCount,
  );
  const offset = Number(url.searchParams.get('offset') ?? 0);
  const limit = Number(url.searchParams.get('limit') ?? 20);
  return new Response(
    JSON.stringify({
      feedbacks: filtered.slice(offset, offset + limit),
      totalCount: filtered.length,
      userId: null,
    }),
    { status: 200 },
  );
};

const meta = {
  title: 'Pages/Feedback/一覧',
  component: FeedbackContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/feedback' } },
  },
  args: {
    initialResult: {
      feedbacks: mockFeedbackList,
      totalCount: mockFeedbackList.length,
    },
    fetcher: fetchFeedbacks,
  },
  decorators: [
    (Story, context) => (
      <PageStoryFrame
        searchParams={
          typeof context.parameters.searchParams === 'string'
            ? context.parameters.searchParams
            : ''
        }
      >
        <PageHeader
          backHref="/home"
          title="フィードバック"
          actions={<NewFeedbackButton />}
        />
        <div className={pageStyles.pageContainer}>
          <Story />
        </div>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof FeedbackContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};

/** カテゴリフィルタ: バグ */
export const FilteredByBug: Story = {
  parameters: { searchParams: '?category=BUG' },
  args: {
    initialResult: {
      feedbacks: mockFeedbackList.filter(
        (feedback) => feedback.category === 'BUG',
      ),
      totalCount: mockFeedbackList.filter(
        (feedback) => feedback.category === 'BUG',
      ).length,
    },
  },
};
/** 結果なし */
export const Empty: Story = {
  args: { initialResult: { feedbacks: [], totalCount: 0 } },
};
/** カード少数 */
export const FewItems: Story = {
  args: {
    initialResult: { feedbacks: mockFeedbackList.slice(0, 3), totalCount: 3 },
  },
};
