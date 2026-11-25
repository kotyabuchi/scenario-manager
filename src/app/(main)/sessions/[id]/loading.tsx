import * as styles from './styles';

export default function SessionDetailLoading() {
  return (
    <div className={styles.pageContainer} aria-busy="true">
      <output className={styles.loading_status}>
        セッション詳細を読み込み中
      </output>
      <div className={styles.mainContent}>
        <div className={styles.loading_phaseSkeleton}>
          <div className={styles.loading_phaseHeader}>
            <div className={styles.loading_phaseTitleGroup}>
              <div
                className={`${styles.loading_skeleton} ${styles.loading_phaseLabel}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_phaseTitle}`}
              />
            </div>
            <div
              className={`${styles.loading_skeleton} ${styles.loading_phaseAction}`}
            />
          </div>
          <div className={styles.loading_phaseSteps}>
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className={styles.loading_phaseStep}>
                <div
                  className={`${styles.loading_skeleton} ${styles.loading_phaseCircle}`}
                />
                <div
                  className={`${styles.loading_skeleton} ${styles.loading_phaseStepLabel}`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className={styles.pageGrid}>
          <div className={styles.mainColumn}>
            <div className={styles.loading_cardSkeleton}>
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_lineShort}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
            </div>
            <div className={styles.loading_cardSkeleton}>
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_lineShort}`}
              />
            </div>
          </div>

          <div className={styles.sidebarColumn}>
            <div className={styles.loading_cardSkeleton}>
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_lineShort}`}
              />
              <div
                className={`${styles.loading_skeleton} ${styles.loading_line}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
