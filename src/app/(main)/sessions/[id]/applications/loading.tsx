import { ApplicationCardSkeleton } from './_components/ApplicationCardSkeleton';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { paginationRoot } from '@/components/elements/pagination/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

const placeholderCards = [1, 2, 3, 4, 5, 6];
const placeholderPages = ['previous', 'first', 'second', 'next'];

export default function ApplicationsLoading() {
  return (
    <SkeletonStatus label="申請を読み込み中" className={styles.pageContainer}>
      <PageHeaderSkeleton titleWidth={144} />

      <div className={styles.mainContent}>
        <div className={styles.approval_statsBar}>
          <Skeleton width={144} height={20} withA11y={false} />
          <div className={styles.approval_statsRight}>
            <Skeleton width={56} height={16} withA11y={false} />
            <Skeleton width={18} height={24} withA11y={false} />
            <Skeleton width={36} height={16} withA11y={false} />
            <Skeleton width={100} height={8} withA11y={false} />
          </div>
        </div>

        <div className={styles.filterBar_container}>
          <div className={styles.filterBar_searchArea}>
            <Skeleton variant="rectangle" height={40} withA11y={false} />
          </div>
          <div className={styles.filterBar_selectArea}>
            <Skeleton
              variant="rectangle"
              width={104}
              height={36}
              withA11y={false}
            />
            <Skeleton
              variant="rectangle"
              width={104}
              height={36}
              withA11y={false}
            />
          </div>
        </div>

        <div className={styles.approval_grid}>
          {placeholderCards.map((card) => (
            <ApplicationCardSkeleton key={card} />
          ))}
        </div>
        <div className={styles.approval_pagination}>
          <div className={paginationRoot}>
            {placeholderPages.map((page) => (
              <Skeleton
                key={page}
                variant="rectangle"
                width={28}
                height={28}
                withA11y={false}
              />
            ))}
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}
