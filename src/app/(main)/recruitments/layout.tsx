import { SessionBrowseShell } from '../sessions/_components/SessionBrowseShell/SessionBrowseShell';
import { SessionPagePanel } from '../sessions/_components/SessionPagePanel';
import { getAllSystems, getCurrentUserId } from '../sessions/adapter';
import { RecruitmentBrowse } from './_components/RecruitmentBrowse';
import { RECRUITMENT_PAGE_HEADING } from './_components/RecruitmentBrowse/recruitmentPageHeading';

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
        systems.success ? (
          <RecruitmentBrowse viewerId={userId} systems={systems.data} />
        ) : (
          <SessionPagePanel {...RECRUITMENT_PAGE_HEADING}>
            <p role="alert">システム一覧を取得できませんでした</p>
          </SessionPagePanel>
        )
      }
    >
      {children}
    </SessionBrowseShell>
  );
}
