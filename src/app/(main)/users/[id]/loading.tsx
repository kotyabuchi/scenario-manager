import * as styles from './styles';

import * as cardStyles from '@/components/blocks/Profile/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

const PROFILE_META = ['role', 'lastLogin'];

export default function UserProfileLoading() {
  return (
    <SkeletonStatus
      label="公開プロフィールを読み込み中"
      className={styles.container}
    >
      <div className={styles.title}>
        <Skeleton width="min(240px, 100%)" height={28} withA11y={false} />
      </div>
      <div className={styles.content}>
        <section className={styles.section}>
          <div className={cardStyles.card_card}>
            <div className={cardStyles.card_header}>
              <Skeleton variant="circle" width={64} withA11y={false} />
              <div className={cardStyles.card_info}>
                <Skeleton width="min(152px, 100%)" lines={2} withA11y={false} />
              </div>
            </div>

            <hr className={cardStyles.card_divider} />
            <div>
              <div className={cardStyles.card_sectionTitle}>
                <Skeleton width={72} height={16} withA11y={false} />
              </div>
              <Skeleton lines={2} withA11y={false} />
            </div>

            <hr className={cardStyles.card_divider} />
            <div>
              {PROFILE_META.map((item) => (
                <div className={cardStyles.card_metaItem} key={item}>
                  <Skeleton width={64} height={12} withA11y={false} />
                  <Skeleton width={96} height={16} withA11y={false} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </SkeletonStatus>
  );
}
