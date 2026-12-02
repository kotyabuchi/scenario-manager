import { notFound, redirect } from 'next/navigation';
import { isNil } from 'ramda';

import { getCurrentUserId } from '../../adapter';
import { isSessionManager } from '../../participantAdapter';
import { ApplicationApprovalContent } from './_components/ApplicationApprovalContent';
import { getApplications, getSessionBasicInfo } from './adapter';
import * as styles from './styles';

import { resolveSessionDetailReturnTo } from '@/app/(main)/sessions/routeState';
import { LoginRequired } from '@/components/blocks/AuthPrompt';
import { PageHeader } from '@/components/blocks/PageHeader';

export const metadata = {
  title: '参加申請管理',
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ detailReturnTo?: string | string[] }>;
};

export default async function ApplicationsPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const detailReturnTo = resolveSessionDetailReturnTo(
    query?.detailReturnTo,
    id,
  );

  if (!id) {
    notFound();
  }

  // 認証チェック
  const currentUserId = await getCurrentUserId();
  if (isNil(currentUserId)) {
    return (
      <LoginRequired
        title={metadata.title}
        message="参加申請を管理するにはログインが必要です"
      />
    );
  }

  // 認可チェック（GM/作成者のみアクセス可能）
  const isManager = await isSessionManager(id, currentUserId);
  if (!isManager) {
    redirect(detailReturnTo);
  }

  // データ並列取得
  const [applicationsResult, basicInfoResult] = await Promise.all([
    getApplications(id),
    getSessionBasicInfo(id),
  ]);

  if (!applicationsResult.success) {
    notFound();
  }

  if (!basicInfoResult.success) {
    notFound();
  }

  const applications = applicationsResult.data;
  const { sessionName, maxPlayer } = basicInfoResult.data;

  return (
    <div className={styles.pageContainer}>
      <PageHeader backHref={detailReturnTo} title="参加申請管理" />

      <div className={styles.mainContent}>
        <ApplicationApprovalContent
          sessionId={id}
          sessionName={sessionName}
          maxPlayer={maxPlayer}
          applications={applications}
        />
      </div>
    </div>
  );
}
