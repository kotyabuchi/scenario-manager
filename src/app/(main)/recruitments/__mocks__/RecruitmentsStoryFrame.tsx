import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import {
  createPublicSession,
  createScenarioSystem,
} from '../../sessions/__mocks__/sessionMocks';
import { SessionBrowseShell } from '../../sessions/_components/SessionBrowseShell/SessionBrowseShell';
import { SessionPagePanel } from '../../sessions/_components/SessionPagePanel';

import type { ComponentProps, ReactNode } from 'react';
import type { PublicTab } from '../../sessions/_components/PublicTab';

export const recruitmentId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
export const recruitmentDetailPath = `/recruitments/${recruitmentId}`;

const sessions = [
  createPublicSession({ gameSessionId: recruitmentId }),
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

export const recruitmentListArgs = {
  systems: [createScenarioSystem()],
  fetcher: async (input: Parameters<typeof fetch>[0]) => {
    const { searchParams } = new URL(String(input), 'http://storybook.local');
    const keyword = (searchParams.get('q') ?? '').toLowerCase();
    const filtered = sessions.filter((session) =>
      (session.sessionName + session.scenarioName)
        .toLowerCase()
        .includes(keyword),
    );
    return Response.json({ sessions: filtered, totalCount: filtered.length });
  },
} satisfies ComponentProps<typeof PublicTab>;

/** 実画面の外枠と一覧パネルを、一覧・詳細の Story で再利用する。 */
export const RecruitmentsStoryFrame = ({
  user,
  list,
  children,
}: {
  user: Exclude<ComponentProps<typeof PageStoryFrame>['user'], undefined>;
  list: ReactNode;
  children: ReactNode;
}) => (
  <PageStoryFrame user={user}>
    <SessionBrowseShell
      basePath="/recruitments"
      list={
        <SessionPagePanel
          title="募集"
          description="参加するセッションを見つける"
          createAction={{
            href: '/sessions/new',
            label: 'セッションを募集',
            compactLabel: '募集作成',
          }}
        >
          {list}
        </SessionPagePanel>
      }
    >
      {children}
    </SessionBrowseShell>
  </PageStoryFrame>
);
