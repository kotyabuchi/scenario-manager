import { HomePanels } from './_components/HomePanels';
import * as styles from './styles';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';
import { Skeleton } from '@/components/elements/skeleton';

const placeholderCards = ['first', 'second', 'third', 'fourth'];

export default function HomeLoading() {
  return (
    <HomePanels
      loading
      sidebar={
        <>
          <div className={styles.greeting} aria-hidden="true">
            <Skeleton width="40%" height={16} withA11y={false} />
            <Skeleton width="70%" height={20} withA11y={false} />
            <Skeleton width="90%" height={16} withA11y={false} />
          </div>
          <Skeleton variant="rectangle" height={160} withA11y={false} />
          <div className={styles.loadingSection} aria-hidden="true">
            <Skeleton width="50%" withA11y={false} />
            <Skeleton variant="rectangle" height={252} withA11y={false} />
          </div>
          <div className={styles.loadingSection} aria-hidden="true">
            <Skeleton width="30%" withA11y={false} />
            <Skeleton variant="rectangle" height={98} withA11y={false} />
          </div>
        </>
      }
      main={
        <>
          <div className={styles.loadingSection} aria-hidden="true">
            <Skeleton width="50%" height={20} withA11y={false} />
            <div className={styles.sessions_grid}>
              {placeholderCards.map((row) => (
                <Skeleton
                  key={row}
                  variant="rectangle"
                  height={96}
                  withA11y={false}
                />
              ))}
            </div>
          </div>
          <div className={styles.loadingSection} aria-hidden="true">
            <Skeleton width="50%" height={20} withA11y={false} />
            <div className={styles.scenarioGrid}>
              {placeholderCards.map((card) => (
                <Skeleton
                  key={card}
                  variant="rectangle"
                  height={200}
                  withA11y={false}
                />
              ))}
            </div>
          </div>
        </>
      }
      activity={
        <BrowsePanel>
          <div className={styles.loadingSection} aria-hidden="true">
            <Skeleton width="60%" height={20} withA11y={false} />
            <Skeleton variant="rectangle" height={180} withA11y={false} />
          </div>
        </BrowsePanel>
      }
    />
  );
}
