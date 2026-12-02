import { Suspense } from 'react';

import { SessionBrowseSkeleton } from '../_components/SessionBrowseSkeleton';
import { SessionShell } from '../_components/SessionShell';
import { SessionsBrowseRoute } from './SessionsBrowseRoute';

import type { PropsWithChildren } from 'react';

export default function SessionsBrowseLayout({ children }: PropsWithChildren) {
  return (
    <SessionShell
      basePath="/sessions"
      list={
        <Suspense fallback={<SessionBrowseSkeleton variant="upcoming" />}>
          <SessionsBrowseRoute />
        </Suspense>
      }
    >
      {children}
    </SessionShell>
  );
}
