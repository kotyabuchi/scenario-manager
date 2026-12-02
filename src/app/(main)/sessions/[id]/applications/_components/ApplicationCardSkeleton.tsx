import * as styles from '../styles';

import { Card } from '@/components/elements/card/card';
import { Skeleton } from '@/components/elements/skeleton';

/** 参加申請カードの読み込み表示。 */
export const ApplicationCardSkeleton = () => (
  <Card asChild className={styles.card_root} padding="none">
    <article aria-hidden="true">
      <div className={styles.card_header}>
        <div className={styles.card_userRow}>
          <Skeleton
            variant="rectangle"
            width={36}
            height={36}
            withA11y={false}
          />
          <div className={styles.card_userInfo}>
            <Skeleton width={96} height={16} withA11y={false} />
            <Skeleton width={64} height={12} withA11y={false} />
          </div>
        </div>
        <Skeleton variant="rectangle" width={44} height={20} withA11y={false} />
      </div>

      <Skeleton width={64} height={12} withA11y={false} />

      <hr className={styles.card_divider} />
      <div className={styles.card_statsRow}>
        <Skeleton width={96} height={12} withA11y={false} />
        <Skeleton width={64} height={12} withA11y={false} />
      </div>

      <div className={styles.card_quoteMessage}>
        <Skeleton lines={2} withA11y={false} />
      </div>

      <div className={styles.card_actions}>
        <Skeleton
          className={styles.card_actionButton}
          variant="rectangle"
          height={32}
          withA11y={false}
        />
        <Skeleton
          className={styles.card_actionButton}
          variant="rectangle"
          height={32}
          withA11y={false}
        />
      </div>
    </article>
  </Card>
);
