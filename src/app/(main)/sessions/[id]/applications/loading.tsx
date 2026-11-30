import * as styles from './styles';

import { Card } from '@/components/elements/card/card';

export default function ApplicationsLoading() {
  return (
    <div className={styles.pageContainer}>
      <div className={`${styles.loading_skeleton} ${styles.loading_header}`} />
      <div className={styles.mainContent}>
        <div
          className={`${styles.loading_skeleton} ${styles.loading_subtitle}`}
        />
        <div
          className={`${styles.loading_skeleton} ${styles.loading_filterBar}`}
        />
        <div className={styles.approval_grid}>
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_lineShort}`}
              />
            </Card>
          ))}
        </div>
        <div
          className={`${styles.loading_skeleton} ${styles.loading_pagination}`}
        />
      </div>
    </div>
  );
}
