import { isNil } from 'ramda';

import { pageStoryUser } from '../../../../../.storybook/components/PageStoryFrame';
import { SessionBrowseStoryFrame } from '../__mocks__/SessionBrowseStoryFrame';
import { HistoryTab } from '../_components/HistoryTab';
import historyMeta from '../_components/HistoryTab/HistoryTab.stories';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { UpcomingTab } from '../_components/UpcomingTab';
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
            ) : (
              <SessionPagePanel
                title={fromHistory ? 'セッション履歴' : 'セッション'}
              >
                {fromHistory ? (
                  <HistoryTab {...historyMeta.args} viewerId={userId} />
                ) : (
                  <UpcomingTab {...sessionsMeta.args} viewerId={userId} />
                )}
              </SessionPagePanel>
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
export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const Loading: Story = { render: () => <SessionDetailSkeleton /> };
export const MobileLoading: Story = { ...Mobile, ...Loading };
export const AsParticipant: Story = ParticipantContent;
export const AsGuest: Story = GuestContent;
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
