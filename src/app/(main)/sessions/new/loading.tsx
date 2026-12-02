import * as formStyles from './_components/styles';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { formField_container } from '@/components/elements/form-field/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

export default function NewSessionLoading() {
  return (
    <SkeletonStatus label="セッション作成を読み込み中">
      <div className={styles.pageContainer}>
        <PageHeaderSkeleton />

        <div className={styles.mainContent}>
          <div className={formStyles.form_card}>
            <div className={formStyles.form_body}>
              <section className={formStyles.form_section}>
                <div className={formStyles.form_sectionHeader}>
                  <Skeleton
                    variant="rectangle"
                    width={20}
                    height={20}
                    withA11y={false}
                  />
                  <Skeleton width={72} height={20} withA11y={false} />
                </div>
                <div className={formField_container}>
                  <Skeleton width={92} withA11y={false} />
                  <Skeleton variant="rectangle" height={44} withA11y={false} />
                </div>
                <div className={formField_container}>
                  <Skeleton width={64} withA11y={false} />
                  <Skeleton variant="rectangle" height={112} withA11y={false} />
                </div>
              </section>

              <section className={formStyles.form_section}>
                <div className={formStyles.form_sectionHeader}>
                  <Skeleton
                    variant="rectangle"
                    width={20}
                    height={20}
                    withA11y={false}
                  />
                  <Skeleton width={56} height={20} withA11y={false} />
                </div>
                <div className={formStyles.form_optionRow}>
                  <div className={formStyles.form_optionText}>
                    <Skeleton width={92} withA11y={false} />
                    <Skeleton width={132} height={12} withA11y={false} />
                  </div>
                  <Skeleton
                    variant="rectangle"
                    width={140}
                    height={40}
                    withA11y={false}
                  />
                </div>
                <Skeleton variant="rectangle" height={40} withA11y={false} />
                <div className={formStyles.form_membersEmpty}>
                  <Skeleton
                    width={192}
                    className={styles.skeletonCenteredLine}
                    withA11y={false}
                  />
                </div>
              </section>

              <section className={formStyles.form_section}>
                <div className={formStyles.form_sectionHeader}>
                  <Skeleton
                    variant="rectangle"
                    width={20}
                    height={20}
                    withA11y={false}
                  />
                  <Skeleton width={72} height={20} withA11y={false} />
                </div>
                <div className={formStyles.scenario_emptyState}>
                  <Skeleton width="65%" withA11y={false} />
                  <Skeleton width="72%" height={12} withA11y={false} />
                  <Skeleton
                    variant="rectangle"
                    width={148}
                    height={40}
                    withA11y={false}
                  />
                </div>
              </section>

              <section className={formStyles.form_section}>
                <div className={formStyles.form_sectionHeader}>
                  <Skeleton
                    variant="rectangle"
                    width={20}
                    height={20}
                    withA11y={false}
                  />
                  <Skeleton width={56} height={20} withA11y={false} />
                </div>
                <div className={formStyles.form_miscGrid}>
                  <div className={formStyles.form_miscSpan}>
                    <div className={formStyles.form_optionRow}>
                      <div className={formStyles.form_optionText}>
                        <Skeleton width={72} withA11y={false} />
                        <Skeleton width={160} height={12} withA11y={false} />
                      </div>
                      <Skeleton width={40} height={22} withA11y={false} />
                    </div>
                  </div>
                  <div className={formField_container}>
                    <Skeleton width={80} withA11y={false} />
                    <Skeleton
                      variant="rectangle"
                      height={44}
                      withA11y={false}
                    />
                  </div>
                  <div className={formField_container}>
                    <Skeleton width={96} withA11y={false} />
                    <Skeleton
                      variant="rectangle"
                      height={44}
                      withA11y={false}
                    />
                  </div>
                </div>
                <div className={formStyles.form_optionCard}>
                  <div className={formStyles.form_optionRow}>
                    <div className={formStyles.form_optionText}>
                      <Skeleton width={80} withA11y={false} />
                      <Skeleton width={128} height={12} withA11y={false} />
                    </div>
                    <Skeleton width={40} height={22} withA11y={false} />
                  </div>
                  <hr className={formStyles.form_optionDivider} />
                  <div className={formStyles.form_optionRow}>
                    <Skeleton width={64} withA11y={false} />
                    <Skeleton width={40} height={22} withA11y={false} />
                  </div>
                </div>
              </section>

              <div className={formStyles.form_submitArea}>
                <Skeleton
                  variant="rectangle"
                  width={160}
                  height={40}
                  withA11y={false}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}
