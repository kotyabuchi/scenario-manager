import * as stepStyles from './_components/styles';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { formField_container } from '@/components/elements/form-field/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

export default function ScenarioImportLoading() {
  return (
    <SkeletonStatus
      label="シナリオインポートを読み込み中"
      className={styles.pageContainer}
    >
      <PageHeaderSkeleton titleWidth="min(272px, 75%)" />
      <div className={styles.mainContent}>
        <div className={stepStyles.urlStep_container}>
          <Skeleton width="min(248px, 100%)" lines={2} withA11y={false} />
          <div>
            <div className={formField_container}>
              <Skeleton width={104} height={16} withA11y={false} />
              <Skeleton variant="rectangle" height={44} withA11y={false} />
            </div>
            <div className={stepStyles.urlStep_actions}>
              <Skeleton
                variant="rectangle"
                width="min(200px, 60%)"
                height={44}
                withA11y={false}
              />
              <Skeleton
                variant="rectangle"
                width="min(120px, 35%)"
                height={44}
                withA11y={false}
              />
            </div>
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}
