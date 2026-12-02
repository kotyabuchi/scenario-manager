import * as styles from './styles';

import { Skeleton } from '@/components/elements/skeleton';

export const SessionCompactRowSkeleton = () => (
  <li className={styles.compactRow_link} aria-hidden="true">
    <div className={styles.compactRow_date({ state: 'confirmed' })}>
      <Skeleton width={20} height={16} withA11y={false} />
      <Skeleton width={18} height={10} withA11y={false} />
    </div>
    <div className={styles.compactRow_content}>
      <Skeleton width={136} height={16} withA11y={false} />
      <Skeleton width={80} height={12} withA11y={false} />
    </div>
  </li>
);
