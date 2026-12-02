import * as styles from './styles';

import { Card } from '@/components/elements/card/card';
import { Skeleton } from '@/components/elements/skeleton';

/** セッションカードの形を保つ、初回読み込み用のプレースホルダー。 */
export const SessionCardSkeleton = () => (
  <Card asChild overflow="visible" padding="none">
    <article className={styles.card_container} aria-hidden="true">
      <div className={styles.card_layout}>
        <div className={styles.card_date({ state: 'skeleton' })}>
          <Skeleton variant="rectangle" height={72} withA11y={false} />
        </div>
        <div className={styles.card_body}>
          <Skeleton width="46%" height={13} withA11y={false} />
          <Skeleton width="82%" height={18} withA11y={false} />
          <div className={styles.card_meta}>
            <Skeleton
              variant="circle"
              width={32}
              height={18}
              withA11y={false}
            />
            <Skeleton
              variant="circle"
              width={28}
              height={18}
              withA11y={false}
            />
            <Skeleton width={40} height={12} withA11y={false} />
            <Skeleton width={56} height={12} withA11y={false} />
          </div>
        </div>
        <div className={styles.card_aside}>
          <Skeleton variant="circle" width={64} height={22} withA11y={false} />
          <Skeleton width={84} height={14} withA11y={false} />
        </div>
      </div>
    </article>
  </Card>
);
