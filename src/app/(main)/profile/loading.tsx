import * as styles from './styles';

import * as formStyles from '@/components/blocks/Profile/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

const PROFILE_FIELDS = [
  { name: 'userName', hintWidth: 'min(320px, 100%)', height: 44 },
  { name: 'nickname', hintWidth: 'min(282px, 100%)', height: 44 },
  { name: 'bio', hintWidth: 64, height: 120 },
];

export default function ProfileLoading() {
  return (
    <SkeletonStatus
      label="プロフィール設定を読み込み中"
      className={styles.container}
    >
      <div className={styles.header}>
        <Skeleton width="min(176px, 46%)" height={28} withA11y={false} />
        <Skeleton
          variant="rectangle"
          width="min(172px, 46%)"
          height={40}
          withA11y={false}
        />
      </div>
      <div className={styles.content}>
        <section className={styles.section}>
          <div className={formStyles.editForm_container}>
            <div className={formStyles.editForm_title}>
              <Skeleton width={144} height={20} withA11y={false} />
            </div>
            <div className={formStyles.editForm_form}>
              {PROFILE_FIELDS.map(({ name, hintWidth, height }) => (
                <div className={formStyles.editForm_field} key={name}>
                  <Skeleton width={72} height={16} withA11y={false} />
                  <Skeleton
                    variant="rectangle"
                    height={height}
                    withA11y={false}
                  />
                  <Skeleton width={hintWidth} height={12} withA11y={false} />
                </div>
              ))}
              <Skeleton
                variant="rectangle"
                height={50}
                className={formStyles.editForm_submitButton}
                withA11y={false}
              />
            </div>
          </div>
        </section>
      </div>
    </SkeletonStatus>
  );
}
