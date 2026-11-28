import { pageStoryUser } from '../../../../.storybook/components/PageStoryFrame';
import { SessionBrowseStoryFrame } from './__mocks__/SessionBrowseStoryFrame';
import { createMySession } from './__mocks__/sessionMocks';
import { LoginPrompt } from './_components/LoginPrompt';
import { SessionPagePanel } from './_components/SessionPagePanel';
import { UpcomingTab } from './_components/UpcomingTab';
import {
  Empty as EmptyContent,
  Loading as LoadingContent,
} from './_components/UpcomingTab/UpcomingTab.stories';
import { SessionDetailContent } from './[id]/_components/SessionDetailContent';
import { Default as DetailContent } from './[id]/_components/SessionDetailContent.stories';

import type { Meta, StoryObj } from '@storybook/react';

const selectedId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const scheduled = [
  createMySession({
    gameSessionId: selectedId,
    sessionName: DetailContent.args.session.sessionName,
    scheduleDate: '2026-11-01T20:00:00',
  }),
  createMySession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
    sessionName: '星降る夜の約束',
    scheduleDate: '2026-11-03T21:00:00',
    sessionPhase: 'PREPARATION',
  }),
  createMySession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAX',
    sessionName: '霧の港町',
    scheduleDate: '2026-11-08T13:00:00',
  }),
];
const scheduledFirstPage = scheduled.slice(0, 2);
const unscheduled = [
  createMySession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAY',
    sessionName: '忘れられた図書館',
  }),
  createMySession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAZ',
    sessionName: '雨音のアトリエ',
    myRole: 'PLAYER',
    sessionPhase: 'PREPARATION',
  }),
];

const meta = {
  title: 'Pages/Sessions/一覧',
  component: UpcomingTab,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/sessions' } },
  },
  args: {
    viewerId: pageStoryUser.userId,
    fetcher: async (input: Parameters<typeof fetch>[0]) => {
      const { pathname, searchParams } = new URL(
        String(input),
        'http://storybook.local',
      );
      if (pathname === '/api/sessions/calendar') {
        return Response.json({
          sessions: scheduledFirstPage,
          unscheduledSessions: unscheduled,
        });
      }
      if (searchParams.get('group') === 'unscheduled') {
        return Response.json({
          sessions: unscheduled,
          totalCount: unscheduled.length,
        });
      }
      const sessions =
        searchParams.get('offset') === '0'
          ? scheduledFirstPage
          : scheduled.slice(scheduledFirstPage.length);
      return Response.json({ sessions, totalCount: scheduled.length });
    },
  },
  decorators: [
    (Story, context) => (
      <SessionBrowseStoryFrame
        basePath="/sessions"
        user={context.parameters.isGuest === true ? null : pageStoryUser}
        list={
          context.parameters.isGuest === true ? (
            <LoginPrompt message="参加予定を確認するにはログインが必要です" />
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
          )
        }
      >
        {context.parameters.showDetail === true ? (
          <SessionDetailContent
            {...DetailContent.args}
            session={{
              ...DetailContent.args.session,
              gameSessionId: selectedId,
              scheduleDate: '2026-11-01T20:00:00',
            }}
          />
        ) : null}
      </SessionBrowseStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof UpcomingTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
export const DetailOpen: Story = {
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: `/sessions/${selectedId}` } },
  },
};
export const Empty: Story = EmptyContent;
export const Loading: Story = LoadingContent;
export const Failed: Story = {
  args: {
    fetcher: async (input) => {
      const { searchParams } = new URL(String(input), 'http://storybook.local');
      return searchParams.get('group') === 'scheduled'
        ? new Response(null, { status: 500 })
        : meta.args.fetcher(input);
    },
  },
};
export const Guest: Story = { parameters: { isGuest: true } };
