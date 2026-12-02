import * as styles from './styles';

import { Skeleton } from '@/components/elements/skeleton';

export const FeedbackCompactRowSkeleton = () => (
  <li className={styles.row} aria-hidden="true">
    <div className={styles.votes}>
      <Skeleton width={12} height={12} withA11y={false} />
      <Skeleton width={18} height={16} withA11y={false} />
    </div>
    <div className={styles.rowContent}>
      <Skeleton width={84} height={16} withA11y={false} />
      <Skeleton width="84%" height={18} withA11y={false} />
    </div>
  </li>
);
