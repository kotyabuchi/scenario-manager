import { ScheduleWorkspaceSkeleton } from './_components/ScheduleWorkspaceSkeleton';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { SkeletonStatus } from '@/components/elements/skeleton';

export default function SubmitAvailabilityLoading() {
  return (
    <SkeletonStatus label="スケジュールの提出を読み込み中">
      <div className={styles.mainContent}>
        <PageHeaderSkeleton titleWidth={192} withBackLabel withDescription />
        <ScheduleWorkspaceSkeleton mode="submit" />
      </div>
    </SkeletonStatus>
  );
}
