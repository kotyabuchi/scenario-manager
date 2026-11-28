import { isNil } from 'ramda';

import { HistoryTab } from '../_components/HistoryTab';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionBrowseShell } from '../_components/SessionBrowseShell/SessionBrowseShell';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { getAllSystems, getCurrentUserId } from '../adapter';

import { getAppLogger } from '@/lib/logger';

import type { PropsWithChildren } from 'react';

export default async function SessionHistoryLayout({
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
      basePath="/sessions/history"
      list={
        isNil(userId) ? (
          <LoginPrompt message="参加履歴を確認するにはログインが必要です" />
        ) : (
          <SessionPagePanel
            title="セッション履歴"
            link={{ href: '/sessions', label: 'セッション一覧に戻る' }}
          >
            {systems.success ? (
              <HistoryTab viewerId={userId} systems={systems.data} />
            ) : (
              <p role="alert">システム一覧を取得できませんでした</p>
            )}
          </SessionPagePanel>
        )
      }
    >
      {children}
    </SessionBrowseShell>
  );
}
