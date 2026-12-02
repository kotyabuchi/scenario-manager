import { isNil } from 'ramda';

import { HistoryTab } from '../_components/HistoryTab';
import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionPagePanel } from '../_components/SessionPagePanel';
import { getAllSystems, getCurrentUserId } from '../adapter';

import { LinkButton } from '@/components/elements/link-button';
import { getAppLogger } from '@/lib/logger';

export const SessionHistoryRoute = async () => {
  const [systems, userId] = await Promise.all([
    getAllSystems(),
    getCurrentUserId(),
  ]);
  if (!systems.success) {
    const logger = getAppLogger(['app', 'sessions']);
    logger.error`システム一覧の取得に失敗しました: ${systems.error}`;
  }

  if (isNil(userId)) {
    return <LoginPrompt message="参加履歴を確認するにはログインが必要です" />;
  }

  return (
    <SessionPagePanel
      title="セッション履歴"
      headingAction={
        <LinkButton href="/sessions" variant="ghost" size="sm">
          セッション一覧に戻る
        </LinkButton>
      }
    >
      {systems.success ? (
        <HistoryTab viewerId={userId} systems={systems.data} />
      ) : (
        <p role="alert">システム一覧を取得できませんでした</p>
      )}
    </SessionPagePanel>
  );
};
