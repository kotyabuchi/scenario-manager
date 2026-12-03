import * as sectionStyles from './_components/styles';
import { creationSections } from './creationSections';
import * as styles from './styles';

import { SessionCardSkeleton } from '@/components/blocks/SessionCard';
import { ScrollArea } from '@/components/elements/scroll-area';
import { Skeleton, SkeletonStatus } from '@/components/elements/skeleton';

export default function NewSessionLoading() {
  return (
    <SkeletonStatus
      label="セッション作成を読み込み中"
      className={styles.creationShell}
    >
      <div className={styles.creationGrid}>
        <div className={styles.creationSidebar}>
          <Skeleton width={100} height={20} withA11y={false} />
          <Skeleton width={152} height={24} withA11y={false} />
          <div className={styles.creationToc}>
            <div className={styles.creationSections}>
              {Object.values(creationSections).map(({ id }) => (
                <Skeleton key={id} width="85%" height={20} withA11y={false} />
              ))}
            </div>
          </div>
          <div className={styles.creationHint}>
            <Skeleton width="85%" height={20} withA11y={false} />
            <Skeleton lines={3} withA11y={false} />
          </div>
        </div>

        <div className={styles.creationWorkspaceSurface}>
          <div className={styles.creationWorkspace}>
            <ScrollArea
              className={styles.creationScrollArea}
              viewportClassName={styles.creationScrollViewport}
              scrollbar="hidden"
            >
              <div className={styles.creationSections}>
                <div className={sectionStyles.section}>
                  <Skeleton width={72} height={20} withA11y={false} />
                  <Skeleton width={92} withA11y={false} />
                  <Skeleton variant="rectangle" height={48} withA11y={false} />
                  <Skeleton width={64} withA11y={false} />
                  <Skeleton variant="rectangle" height={112} withA11y={false} />
                </div>
                <div className={sectionStyles.section}>
                  <Skeleton width={72} height={20} withA11y={false} />
                  <Skeleton variant="rectangle" height={72} withA11y={false} />
                </div>
                <div className={sectionStyles.section}>
                  <Skeleton width={56} height={20} withA11y={false} />
                  <Skeleton width={124} withA11y={false} />
                  <div className={styles.creationSkeletonRoles}>
                    {['keeper', 'player', 'spectator'].map((role) => (
                      <Skeleton
                        key={role}
                        variant="rectangle"
                        height={60}
                        withA11y={false}
                      />
                    ))}
                  </div>
                  <Skeleton width={108} withA11y={false} />
                  <Skeleton variant="rectangle" height={48} withA11y={false} />
                </div>
                <div className={sectionStyles.section}>
                  <Skeleton width={160} height={20} withA11y={false} />
                  <Skeleton variant="rectangle" height={64} withA11y={false} />
                  <Skeleton variant="rectangle" height={48} withA11y={false} />
                  <Skeleton variant="rectangle" height={64} withA11y={false} />
                  <Skeleton variant="rectangle" height={64} withA11y={false} />
                </div>
              </div>
            </ScrollArea>
            <div className={styles.creationSubmitBar}>
              <div className={styles.creationSubmitNote}>
                <Skeleton width="64%" withA11y={false} />
              </div>
              <Skeleton
                variant="rectangle"
                width={88}
                height={44}
                withA11y={false}
              />
              <Skeleton
                variant="rectangle"
                width={164}
                height={44}
                withA11y={false}
              />
            </div>
            <div className={styles.creationPreview}>
              <Skeleton width={120} height={20} withA11y={false} />
              <SessionCardSkeleton layout="stacked" hasDescription />
              <Skeleton width="72%" withA11y={false} />
            </div>
          </div>
        </div>
      </div>
    </SkeletonStatus>
  );
}
