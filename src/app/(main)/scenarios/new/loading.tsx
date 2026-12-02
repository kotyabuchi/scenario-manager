import * as formStyles from './_components/styles';
import * as styles from './styles';

import { PageHeaderSkeleton } from '@/components/blocks/PageHeader/PageHeaderSkeleton';
import { fileUpload_rootSquare } from '@/components/elements/file-upload/styles';
import { formField_container } from '@/components/elements/form-field/styles';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

const HANDOUT_OPTIONS = ['none', 'public', 'secret'];
const RANGE_FIELDS = ['players', 'playtime'];
const TAG_WIDTHS = [64, 80, 56, 96, 72, 48];

export default function ScenarioNewLoading() {
  return (
    <SkeletonStatus
      label="シナリオ登録を読み込み中"
      className={styles.pageContainer}
    >
      <PageHeaderSkeleton
        titleWidth={160}
        actions={<Skeleton width={128} height={16} withA11y={false} />}
      />
      <div className={styles.mainContent}>
        <div className={formStyles.form_card}>
          <div className={formStyles.form_body}>
            <div className={formStyles.form_topRow}>
              <div className={formStyles.form_imageSection}>
                <div className={formField_container}>
                  <Skeleton width={112} height={16} withA11y={false} />
                  <div className={formStyles.form_imageUploadWrapper}>
                    <Skeleton
                      variant="rectangle"
                      height="auto"
                      className={fileUpload_rootSquare}
                      withA11y={false}
                    />
                  </div>
                </div>
              </div>
              <div className={formStyles.form_rightFields}>
                <div className={formField_container}>
                  <Skeleton width={80} height={16} withA11y={false} />
                  <Skeleton variant="rectangle" height={44} withA11y={false} />
                </div>
                <div className={formField_container}>
                  <Skeleton width={112} height={16} withA11y={false} />
                  <Skeleton variant="rectangle" height={44} withA11y={false} />
                </div>
                <div className={formField_container}>
                  <Skeleton width={104} height={16} withA11y={false} />
                  <div className={formStyles.skeleton_radioOptions}>
                    {HANDOUT_OPTIONS.map((option) => (
                      <Skeleton
                        key={option}
                        width={56}
                        height={18}
                        withA11y={false}
                      />
                    ))}
                  </div>
                </div>
                <div className={formField_container}>
                  <Skeleton width={52} height={16} withA11y={false} />
                  <Skeleton variant="rectangle" height={44} withA11y={false} />
                </div>
              </div>
            </div>

            <div className={formStyles.form_section}>
              <div className={formField_container}>
                <Skeleton width={96} height={16} withA11y={false} />
                <Skeleton variant="rectangle" height={120} withA11y={false} />
              </div>
              <div className={formField_container}>
                <Skeleton width={36} height={16} withA11y={false} />
                <div className={formStyles.form_chips}>
                  {TAG_WIDTHS.map((width) => (
                    <Skeleton
                      key={width}
                      variant="rectangle"
                      width={width}
                      height={28}
                      withA11y={false}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className={formStyles.form_sliderGrid}>
              {RANGE_FIELDS.map((field) => (
                <div className={formStyles.form_field} key={field}>
                  <Skeleton width={80} height={16} withA11y={false} />
                  <div className={formStyles.form_sliderControls}>
                    <Skeleton height={8} withA11y={false} />
                    <div className={formStyles.form_sliderMinMax}>
                      <Skeleton width={16} height={12} withA11y={false} />
                      <Skeleton width={64} height={12} withA11y={false} />
                      <Skeleton width={24} height={12} withA11y={false} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={formField_container}>
              <Skeleton width={60} height={16} withA11y={false} />
              <Skeleton variant="rectangle" height={44} withA11y={false} />
            </div>
          </div>
          <hr className={formStyles.form_divider} />
          <div className={formStyles.form_footer}>
            <Skeleton
              variant="rectangle"
              width={112}
              height={44}
              withA11y={false}
            />
            <Skeleton
              variant="rectangle"
              width={116}
              height={44}
              withA11y={false}
            />
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}
