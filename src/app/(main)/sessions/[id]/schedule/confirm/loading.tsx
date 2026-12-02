import { ScheduleWorkspaceSkeleton } from '../availability/_components/ScheduleWorkspaceSkeleton';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { SkeletonStatus } from '@/components/elements/skeleton';

export default function ScheduleConfirmLoading() {
  return (
    <SkeletonStatus label="日程の確定を読み込み中">
      <div className={styles.mainContent}>
        <PageHeaderSkeleton titleWidth={168} withBackLabel withDescription />
        <ScheduleWorkspaceSkeleton mode="confirm" />
      </div>
    </SkeletonStatus>
  );
}
