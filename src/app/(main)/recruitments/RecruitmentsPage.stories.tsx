import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../.storybook/components/PageStoryFrame';
import { createPublicSession } from '../sessions/__mocks__/sessionMocks';
import { PublicTab } from '../sessions/_components/PublicTab';
import publicMeta, {
  Empty as EmptyContent,
  Failed as FailedContent,
  Loading as LoadingContent,
} from '../sessions/_components/PublicTab/PublicTab.stories';
import { SessionPagePanel } from '../sessions/_components/SessionPagePanel';
import { SessionWorkspace } from '../sessions/_components/SessionWorkspace/SessionWorkspace';
import { SessionDetailPresence } from '../sessions/_components/SessionWorkspace/SessionWorkspaceContext';
import { AsGuest as DetailContent } from '../sessions/[id]/_components/SessionDetailContent.stories';
import { SessionDetailPageContent } from '../sessions/[id]/_components/SessionDetailPageContent';

import type { Meta, StoryObj } from '@storybook/react';

const selectedId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
const publicSessions = [
  createPublicSession({ gameSessionId: selectedId }),
  createPublicSession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
    sessionName: '星降る夜の約束',
    scheduleDate: '2026-11-03T21:00:00',
  }),
  createPublicSession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAX',
    sessionName: '霧の港町',
    scheduleDate: '2026-11-08T13:00:00',
  }),
  createPublicSession({
    gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAY',
    sessionName: '雨上がりのアトリエ',
    scheduleDate: '2026-11-15T20:00:00',
  }),
];
const initialPage = {
  sessions: publicSessions.slice(0, 3),
  totalCount: publicSessions.length,
};

const meta = {
  title: 'Pages/Recruitments/一覧',
  component: PublicTab,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/recruitments' } },
  },
  args: {
    ...publicMeta.args,
    isLoggedIn: false,
    viewerId: null,
    initialResult: initialPage,
    fetcher: async (input?: Parameters<typeof fetch>[0]) => {
      const query = new URL(String(input), 'http://storybook.local')
        .searchParams;
      const filtered = publicSessions.filter((session) =>
        (session.sessionName + session.scenarioName)
          .toLowerCase()
          .includes((query.get('q') ?? '').toLowerCase()),
      );
      // 少数のfixtureで、実APIと同じoffset=20の追加取得を確認する。
      const items =
        Number(query.get('offset') ?? '0') > 0 ? filtered.slice(3) : filtered;
      return new Response(
        JSON.stringify({ sessions: items, totalCount: filtered.length }),
        { status: 200 },
      );
    },
  },
  decorators: [
    (Story, context) => (
      <PageStoryFrame user={context.args.isLoggedIn ? pageStoryUser : null}>
        <SessionWorkspace
          basePath="/recruitments"
          detail={
            context.parameters.showDetail === true ? (
              <SessionDetailPresence>
                <SessionDetailPageContent
                  {...DetailContent.args}
                  session={{
                    ...DetailContent.args.session,
                    gameSessionId: selectedId,
                  }}
                  backHref="/recruitments"
                />
              </SessionDetailPresence>
            ) : null
          }
        >
          <SessionPagePanel
            title="募集"
            description="参加するセッションを見つける"
            createAction={{
              href: '/sessions/new',
              label: 'セッションを募集',
              compactLabel: '募集作成',
            }}
          >
            <Story />
          </SessionPagePanel>
        </SessionWorkspace>
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof PublicTab>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {
  args: {
    initialResult: {
      sessions: publicSessions,
      totalCount: publicSessions.length,
    },
  },
};
export const DetailOpen: Story = {
  args: { ...Default.args },
  parameters: {
    showDetail: true,
    nextjs: { navigation: { pathname: `/recruitments/${selectedId}` } },
  },
};
export const SignedIn: Story = {
  args: { isLoggedIn: true, viewerId: pageStoryUser.userId },
};
export const Empty: Story = EmptyContent;
export const Loading: Story = LoadingContent;
export const Failed: Story = FailedContent;
