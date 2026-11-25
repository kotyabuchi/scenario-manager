import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../.storybook/components/PageStoryFrame';
import { createMySession } from './__mocks__/sessionMocks';
import { LoginPrompt } from './_components/LoginPrompt';
import { SessionPagePanel } from './_components/SessionPagePanel';
import { SessionWorkspace } from './_components/SessionWorkspace/SessionWorkspace';
import { SessionDetailPresence } from './_components/SessionWorkspace/SessionWorkspaceContext';
import { UpcomingTab } from './_components/UpcomingTab';
import upcomingMeta, {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from './_components/UpcomingTab/UpcomingTab.stories';
import { Default as DetailContent } from './[id]/_components/SessionDetailContent.stories';
import { SessionDetailPageContent } from './[id]/_components/SessionDetailPageContent';

import type { Meta, StoryObj } from '@storybook/react';

const selectedId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const scheduled = {
  sessions: [
    createMySession({
      gameSessionId: selectedId,
      scheduleDate: '2026-11-01T20:00:00',
    }),
    createMySession({
      gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
      sessionName: '星降る夜の約束',
      scheduleDate: '2026-11-03T21:00:00',
      sessionPhase: 'PREPARATION',
    }),
  ],
  totalCount: 3,
};
const laterSession = createMySession({
  gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAX',
  sessionName: '霧の港町',
  scheduleDate: '2026-11-08T13:00:00',
});
const unscheduled = {
  sessions: [
    createMySession({
      gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAY',
      sessionName: '忘れられた図書館',
      scheduleDate: null,
    }),
    createMySession({
      gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAZ',
      sessionName: '雨音のアトリエ',
      scheduleDate: null,
      myRole: 'PLAYER',
      sessionPhase: 'PREPARATION',
    }),
  ],
  totalCount: 2,
};

const meta = {
  title: 'Pages/Sessions/一覧',
  component: UpcomingTab,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/sessions' } },
  },
  args: {
    ...upcomingMeta.args,
    viewerId: pageStoryUser.userId,
    fetcher: async (input?: Parameters<typeof fetch>[0]) =>
      new Response(
        JSON.stringify(
          String(input).includes('/calendar?')
            ? {
                sessions: scheduled.sessions,
                unscheduledSessions: unscheduled.sessions,
              }
            : String(input).includes('group=unscheduled')
              ? unscheduled
              : {
                  sessions: String(input).includes('offset=20')
                    ? [laterSession]
                    : [...scheduled.sessions, laterSession],
                  totalCount: scheduled.totalCount,
                },
        ),
        { status: 200 },
      ),
    initialResult: {
      sessions: [...scheduled.sessions, ...unscheduled.sessions],
      totalCount: 5,
    },
    initialScheduledResult: scheduled,
    initialUnscheduledResult: unscheduled,
  },
  decorators: [
    (Story, context) => (
      <PageStoryFrame
        user={context.parameters.isGuest === true ? null : pageStoryUser}
      >
        <SessionWorkspace
          basePath="/sessions"
          detail={
            context.parameters.showDetail === true ? (
              <SessionDetailPresence>
                <SessionDetailPageContent
                  {...DetailContent.args}
                  session={{
                    ...DetailContent.args.session,
                    gameSessionId: selectedId,
                  }}
                  backHref="/sessions"
                />
              </SessionDetailPresence>
            ) : null
          }
        >
          {context.parameters.isGuest === true ? (
            <LoginPrompt
              message="参加予定を確認するにはログインが必要です"
              returnTo="/sessions"
            />
          ) : (
            <SessionPagePanel
              title="セッション"
              description="参加・主催しているセッション"
              createAction={{
                href: '/sessions/new',
                label: 'セッションを作成',
                compactLabel: '新規作成',
              }}
              link={{ href: '/sessions/history', label: '過去のセッション' }}
            >
              <Story />
            </SessionPagePanel>
          )}
        </SessionWorkspace>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof UpcomingTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const DetailOpen: Story = {
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: `/sessions/${selectedId}` } },
  },
};
export const Empty: Story = {
  ...EmptyContent,
  args: {
    ...EmptyContent.args,
    initialUnscheduledResult: { sessions: [], totalCount: 0 },
  },
};
export const Loading: Story = LoadingContent;
export const Failed: Story = FailedContent;
export const Guest: Story = { parameters: { isGuest: true } };
