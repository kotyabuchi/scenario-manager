import * as styles from './styles';

import { Skeleton } from '@/components/elements/skeleton';

export const RecruitmentCompactRowSkeleton = () => (
  <li className={styles.compactRow_link} aria-hidden="true">
    <div className={styles.compactRow_date()}>
      <Skeleton width={18} height={10} withA11y={false} />
      <Skeleton width={20} height={16} withA11y={false} />
    </div>
    <div className={styles.compactRow_content}>
      <Skeleton width={68} height={14} withA11y={false} />
      <Skeleton width={136} height={18} withA11y={false} />
      <Skeleton width={48} height={14} withA11y={false} />
    </div>
  </li>
);
