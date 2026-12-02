import * as styles from './styles';

import { DateBlock } from '@/components/elements/DateBlock';
import { Skeleton } from '@/components/elements/skeleton';

export const RecruitmentCompactRowSkeleton = () => (
  <li className={styles.compactRow_link} aria-hidden="true">
    <DateBlock size="small" isLoading />
    <div className={styles.compactRow_content}>
      <Skeleton width={68} height={14} withA11y={false} />
      <Skeleton width={136} height={18} withA11y={false} />
      <Skeleton width={48} height={14} withA11y={false} />
    </div>
  </li>
);
