import { isNil } from 'ramda';

import { LoginPrompt } from '../_components/LoginPrompt';
import { SessionShell } from '../_components/SessionShell';
import { SessionsBrowse } from '../_components/SessionsBrowse';
import { getCurrentUserId } from '../adapter';

import { getTokyoDate } from '@/lib/sessionSchedule';

import type { PropsWithChildren } from 'react';

export default async function SessionsBrowseLayout({
  children,
}: PropsWithChildren) {
  const userId = await getCurrentUserId();

  return (
    <SessionShell
      basePath="/sessions"
      list={
        isNil(userId) ? (
          <LoginPrompt message="参加予定を確認するにはログインが必要です" />
        ) : (
          <SessionsBrowse viewerId={userId} today={getTokyoDate()} />
        )
      }
    >
      {children}
    </SessionShell>
  );
}
