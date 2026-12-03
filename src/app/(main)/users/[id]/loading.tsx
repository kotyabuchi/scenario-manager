import * as styles from './styles';

import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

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
          <div className={styles.summary}>
            <Skeleton width="min(152px, 100%)" height={20} withA11y={false} />
            <Skeleton width="min(96px, 100%)" withA11y={false} />
            <Skeleton lines={2} withA11y={false} />
          </div>
        </section>
      </div>
    </SkeletonStatus>
  );
}
