import { isNil } from 'ramda';

import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionBrowseShell } from '../_components/SessionBrowseShell/SessionBrowseShell';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { UpcomingTab } from '../_components/UpcomingTab';
import { getCurrentUserId } from '../adapter';

import type { PropsWithChildren } from 'react';

export default async function SessionsBrowseLayout({
  children,
}: PropsWithChildren) {
  const userId = await getCurrentUserId();

  return (
    <SessionBrowseShell
      basePath="/sessions"
      list={
        isNil(userId) ? (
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
            <UpcomingTab viewerId={userId} />
          </SessionPagePanel>
        )
      }
    >
      {children}
    </SessionBrowseShell>
  );
}
