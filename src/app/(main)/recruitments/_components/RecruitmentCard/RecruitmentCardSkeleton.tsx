import * as styles from './styles';

import { Card } from '@/components/elements/card/card';
import { Skeleton } from '@/components/elements/skeleton';

export const RecruitmentCardSkeleton = () => (
  <Card asChild overflow="visible" padding="none">
    <article className={styles.card_container} aria-hidden="true">
      <div className={styles.card_date(false)}>
        <Skeleton width={24} height={12} withA11y={false} />
        <Skeleton width={28} height={24} withA11y={false} />
        <Skeleton width={12} height={12} withA11y={false} />
      </div>
      <div className={styles.card_body}>
        <div className={styles.card_badges}>
          <Skeleton variant="circle" width={84} height={22} withA11y={false} />
          <Skeleton
            className={styles.card_phase}
            variant="circle"
            width={52}
            height={22}
            withA11y={false}
          />
        </div>
        <Skeleton width="76%" height={24} withA11y={false} />
        <Skeleton width="92%" lines={2} withA11y={false} />
        <div className={styles.card_metadata}>
          <div className={styles.card_keeper}>
            <Skeleton
              variant="rectangle"
              width={32}
              height={32}
              withA11y={false}
            />
            <Skeleton width={52} height={14} withA11y={false} />
          </div>
          <Skeleton width={48} height={14} withA11y={false} />
          <Skeleton
            className={styles.card_seats}
            width={52}
            height={14}
            withA11y={false}
          />
        </div>
      </div>
    </article>
  </Card>
);
