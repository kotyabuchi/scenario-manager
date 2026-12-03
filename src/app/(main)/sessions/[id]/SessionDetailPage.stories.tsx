import { expect, fn, within } from '@storybook/test';
import { isNil } from 'ramda';

import { pageStoryUser } from '../../../../../.storybook/components/PageStoryFrame';
import { SessionBrowseStoryFrame } from '../__mocks__/SessionBrowseStoryFrame';
import { HistoryTab } from '../_components/HistoryTab';
import historyMeta from '../_components/HistoryTab/HistoryTab.stories';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { SessionsBrowse } from '../_components/SessionsBrowse';
import ErrorPage from '../error';
import sessionsMeta from '../SessionsPage.stories';
import { SessionDetailContent } from './_components/SessionDetailContent';
import {
  Cancelled as CancelledContent,
  Completed as CompletedContent,
  Default as DefaultContent,
  Empty as EmptyContent,
  AsGuest as GuestContent,
  InProgress as InProgressContent,
  MultipleDates as MultipleDatesContent,
  AsParticipant as ParticipantContent,
  Preparation as PreparationContent,
} from './_components/SessionDetailContent.stories';
import { SessionDetailSkeleton } from './_components/SessionDetailSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const SESSION_ID = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const HISTORY_QUERY = { roles: 'keeper' };

const meta = {
  title: 'Pages/Sessions/詳細',
  component: SessionDetailContent,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/sessions/${SESSION_ID}` },
    },
  },
  args: DefaultContent.args,
  render: (args) => (
    <SessionDetailContent
      {...args}
      session={{ ...args.session, gameSessionId: SESSION_ID }}
    />
  ),
  decorators: [
    (Story, { args, parameters }) => {
      const fromHistory = parameters.fromHistory === true;
      const userId = args.currentUserId;
      return (
        <SessionBrowseStoryFrame
          basePath={fromHistory ? '/sessions/history' : '/sessions'}
          user={isNil(userId) ? null : { ...pageStoryUser, userId }}
          searchParams={
            fromHistory
              ? new URLSearchParams(HISTORY_QUERY).toString()
              : undefined
          }
          list={
            isNil(userId) ? (
              <LoginPrompt
                message={
                  fromHistory
                    ? '参加履歴を確認するにはログインが必要です'
                    : '参加予定を確認するにはログインが必要です'
                }
              />
            ) : fromHistory ? (
              <SessionPagePanel title="セッション履歴">
                <HistoryTab {...historyMeta.args} viewerId={userId} />
              </SessionPagePanel>
            ) : (
              <SessionsBrowse {...sessionsMeta.args} viewerId={userId} />
            )
          }
        >
          <Story />
        </SessionBrowseStoryFrame>
      );
    },
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof SessionDetailContent>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const pane = canvas.queryByRole('region', { name: 'セッション一覧' });
    if (isNil(pane)) {
      const detail = canvas.getByRole('region', { name: 'セッション詳細' });
      await expect(
        within(detail).getByRole('link', { name: '一覧に戻る' }),
      ).toBeVisible();
      return;
    }
    const compactList = await within(pane).findByRole('navigation', {
      name: 'セッション',
    });
    const selected = await within(compactList).findByRole('link', {
      name: DefaultContent.args.session.sessionName,
    });
    await expect(selected).toHaveAttribute('aria-current', 'page');
    await expect(
      canvas.getAllByRole('link', { name: '一覧に戻る' }),
    ).toHaveLength(1);
  },
} satisfies Story;
export const Mobile = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
  play: Default.play,
} satisfies Story;
export const Loading: Story = { render: () => <SessionDetailSkeleton /> };
export const MobileLoading: Story = {
  ...Loading,
  globals: Mobile.globals,
};
export const AsParticipant: Story = ParticipantContent;
export const AsGuest: Story = GuestContent;
export const AsPending: Story = {
  args: {
    ...AsParticipant.args,
    currentUserId: '01HPLAYER000000000000000002',
    participantStatus: 'PENDING',
    timeline: (AsParticipant.args?.timeline ?? []).filter(
      ({ type }) => type !== 'approved',
    ),
  },
};
export const Empty: Story = EmptyContent;
export const Preparation: Story = PreparationContent;
export const MultipleDates: Story = MultipleDatesContent;
export const InProgress: Story = InProgressContent;
export const Completed: Story = CompletedContent;
export const FromHistory: Story = {
  ...Completed,
  parameters: {
    fromHistory: true,
    nextjs: {
      navigation: {
        pathname: `/sessions/history/${SESSION_ID}`,
        query: HISTORY_QUERY,
      },
    },
  },
};
export const Cancelled: Story = CancelledContent;

export const MobileParticipant: Story = {
  ...AsParticipant,
  globals: Mobile.globals,
};
export const MobileGuest: Story = { ...AsGuest, globals: Mobile.globals };
export const MobilePending: Story = { ...AsPending, globals: Mobile.globals };
export const MobileEmpty: Story = { ...Empty, globals: Mobile.globals };
export const MobilePreparation: Story = {
  ...Preparation,
  globals: Mobile.globals,
};
export const MobileMultipleDates: Story = {
  ...MultipleDates,
  globals: Mobile.globals,
};
export const MobileInProgress: Story = {
  ...InProgress,
  globals: Mobile.globals,
};
export const MobileCompleted: Story = { ...Completed, globals: Mobile.globals };
export const MobileCancelled: Story = { ...Cancelled, globals: Mobile.globals };
export const Failed: Story = {
  render: () => (
    <ErrorPage
      error={new Error('セッションの取得に失敗しました')}
      reset={fn()}
    />
  ),
};
export const MobileFailed: Story = { ...Failed, globals: Mobile.globals };
