import * as styles from './styles';

import { DateBlock } from '@/components/elements/DateBlock';
import { Skeleton } from '@/components/elements/skeleton';

export const SessionCompactRowSkeleton = () => (
  <li className={styles.compactRow_link} aria-hidden="true">
    <DateBlock size="small" isLoading />
    <div className={styles.compactRow_content}>
      <Skeleton width={136} height={16} withA11y={false} />
      <Skeleton width={80} height={12} withA11y={false} />
    </div>
  </li>
);
