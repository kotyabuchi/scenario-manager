import { Suspense } from 'react';

import { SessionBrowseSkeleton } from '../_components/SessionBrowseSkeleton';
import { SessionShell } from '../_components/SessionShell';
import { SessionHistoryRoute } from './SessionHistoryRoute';

import type { PropsWithChildren } from 'react';

export default function SessionHistoryLayout({ children }: PropsWithChildren) {
  return (
    <SessionShell
      basePath="/sessions/history"
      list={
        <Suspense fallback={<SessionBrowseSkeleton variant="history" />}>
          <SessionHistoryRoute />
        </Suspense>
      }
    >
      {children}
    </SessionShell>
  );
}
