import { notFound, redirect } from 'next/navigation';
import { isNil } from 'ramda';

import { getCurrentUserId } from '../../../adapter';
import { isSessionManager } from '../../../participantAdapter';
import {
  canConfirmScheduleInCurrentPhase,
  getSchedulingPhases,
} from '../../scheduleFlowGuards';
import { ConfirmAvailabilityWorkspace } from '../availability/_components/ConfirmAvailabilityWorkspace';
import { getAvailabilityWorkspaceData } from '../availability/adapter';
import { confirmScheduleTimeBlocksAction } from './actions';
import { getScheduleRecommendations } from './adapter';
import * as styles from './styles';

import { resolveSessionDetailReturnTo } from '@/app/(main)/sessions/routeState';
import { PageHeader } from '@/components/blocks/PageHeader';

import type { Route } from 'next';
import type { AvailabilityTimeBlockInput } from '../availability/interface';

export const metadata = {
  title: '日程確定',
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ detailReturnTo?: string | string[] }>;
};

export default async function ScheduleConfirmPage({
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

  const currentUserId = await getCurrentUserId();
  if (isNil(currentUserId)) {
    redirect('/login' as Route);
  }

  const isManager = await isSessionManager(id, currentUserId);
  if (!isManager) {
    redirect(detailReturnTo);
  }

  const phasesResult = await getSchedulingPhases(id);
  if (!phasesResult.success) {
    notFound();
  }
  if (!canConfirmScheduleInCurrentPhase(phasesResult.data.sessionPhase)) {
    redirect(detailReturnTo);
  }

  const [workspaceResult, recommendationsResult] = await Promise.all([
    getAvailabilityWorkspaceData(id, currentUserId),
    getScheduleRecommendations(id),
  ]);

  if (!workspaceResult.success) {
    notFound();
  }
  if (!recommendationsResult.success) {
    notFound();
  }

  async function confirmTimeBlocksServerAction(
    timeBlocks: AvailabilityTimeBlockInput[],
  ) {
    'use server';
    return confirmScheduleTimeBlocksAction(id, { timeBlocks });
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.mainContent}>
        <PageHeader
          backHref={detailReturnTo}
          backLabel={workspaceResult.data.sessionName}
          title="日程を確定する"
        />

        <ConfirmAvailabilityWorkspace
          workspaceData={workspaceResult.data}
          cancelHref={detailReturnTo}
          recommendationGroups={recommendationsResult.data}
          onConfirmTimeBlocks={confirmTimeBlocksServerAction}
        />
      </div>
    </div>
  );
}
