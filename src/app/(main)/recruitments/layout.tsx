import { PublicTab } from '../sessions/_components/PublicTab';
import { SessionBrowseShell } from '../sessions/_components/SessionBrowseShell/SessionBrowseShell';
import { SessionPagePanel } from '../sessions/_components/SessionPagePanel';
import { getAllSystems, getCurrentUserId } from '../sessions/adapter';

import { getAppLogger } from '@/lib/logger';

import type { PropsWithChildren } from 'react';

export default async function RecruitmentsLayout({
  children,
}: PropsWithChildren) {
  const [systems, userId] = await Promise.all([
    getAllSystems(),
    getCurrentUserId(),
  ]);
  if (!systems.success) {
    const logger = getAppLogger(['app', 'sessions']);
    logger.error`システム一覧の取得に失敗しました: ${systems.error}`;
  }

  return (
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
          {systems.success ? (
            <PublicTab
              viewerId={userId}
              systems={systems.data}
              isLoggedIn={Boolean(userId)}
            />
          ) : (
            <p role="alert">システム一覧を取得できませんでした</p>
          )}
        </SessionPagePanel>
      }
    >
      {children}
    </SessionBrowseShell>
  );
}
