import * as styles from '../styles';
import { SessionDetailFrame } from './SessionDetailFrame';
import * as linkStyles from './ToolsSection/styles';

import { surfaceItem, surfaceNav } from '@/components/blocks/SectionToc/styles';
import { Skeleton } from '@/components/elements/skeleton';

const phaseSteps = [
  { id: 'recruiting', width: 36 },
  { id: 'preparation', width: 48 },
  { id: 'inProgress', width: 60 },
  { id: 'completed', width: 36 },
];

const sections = [
  {
    id: 'basic',
    headingWidth: 72,
    tocWidth: 48,
    content: (
      <>
        <div className={styles.info_scheduleBlock}>
          <Skeleton width={76} height={18} withA11y={false} />
          <Skeleton width="68%" height={28} withA11y={false} />
        </div>
        <div className={styles.info_details}>
          {[54, 64, 48, 80].map((width) => (
            <div key={width} className={styles.info_detailItem}>
              <Skeleton width={width} height={16} withA11y={false} />
              <Skeleton width="70%" height={20} withA11y={false} />
            </div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: 'description',
    headingWidth: 72,
    tocWidth: 48,
    content: <Skeleton lines={3} withA11y={false} />,
  },
  {
    id: 'participants',
    headingWidth: 56,
    tocWidth: 36,
    content: (
      <ul className={styles.participants_list}>
        {[92, 76].map((width) => (
          <li key={width} className={styles.participants_item()}>
            <div className={styles.participants_left}>
              <Skeleton
                variant="rectangle"
                width={40}
                height={40}
                withA11y={false}
              />
              <Skeleton width={width} height={18} withA11y={false} />
            </div>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: 'tools',
    headingWidth: 96,
    tocWidth: 72,
    content: (
      <div className={linkStyles.linkItem}>
        <Skeleton variant="rectangle" width={40} height={40} withA11y={false} />
        <div className={linkStyles.linkItem_content}>
          <Skeleton width={100} height={18} withA11y={false} />
          <Skeleton width="55%" height={14} withA11y={false} />
        </div>
      </div>
    ),
  },
  {
    id: 'memo',
    headingWidth: 72,
    tocWidth: 48,
    content: <Skeleton lines={2} withA11y={false} />,
  },
  {
    id: 'timeline',
    headingWidth: 112,
    tocWidth: 84,
    content: (
      <ol className={styles.timeline_list}>
        {['52%', '44%'].map((width) => (
          <li key={width} className={styles.timeline_item}>
            <Skeleton variant="circle" width={32} withA11y={false} />
            <div className={styles.timeline_content}>
              <Skeleton width={80} height={16} withA11y={false} />
              <Skeleton width={width} height={20} withA11y={false} />
            </div>
          </li>
        ))}
      </ol>
    ),
  },
];

/** セッション詳細の導入、進行、目次と各区画の読み込み表示。 */
export const SessionDetailSkeleton = () => (
  // biome-ignore lint/a11y/useSemanticElements: 詳細の面全体の読み込み状態を伝える
  <div role="status" aria-busy="true" aria-label="セッション詳細を読み込み中">
    <SessionDetailFrame
      aria-hidden="true"
      backBar={
        <div className={styles.detailBar}>
          <Skeleton width={88} height={14} withA11y={false} />
          <div className={styles.detailBackLink}>
            <Skeleton width={96} height={14} withA11y={false} />
          </div>
        </div>
      }
    >
      <header className={styles.detailIntro}>
        <div className={styles.detailSystem}>
          <Skeleton width={112} height={21} withA11y={false} />
        </div>
        <div className={styles.detailTitle}>
          <Skeleton width="72%" height={32} withA11y={false} />
        </div>
        <div className={styles.detailChips}>
          <Skeleton variant="circle" width={64} height={26} withA11y={false} />
          <Skeleton variant="circle" width={84} height={26} withA11y={false} />
        </div>
      </header>

      <div className={styles.phaseOverview}>
        <div className={styles.phaseOverview_header}>
          <div>
            <div className={styles.phaseOverview_label}>
              <Skeleton width={84} height={18} withA11y={false} />
            </div>
            <Skeleton width={112} height={21} withA11y={false} />
          </div>
          <div className={styles.sessionActions_inline}>
            <Skeleton width={108} height={36} withA11y={false} />
            <div className={styles.sessionActions_menuWrap}>
              <Skeleton width={36} height={36} withA11y={false} />
            </div>
          </div>
        </div>
        <div className={styles.phaseOverview_trackWrap}>
          <ol className={styles.phaseOverview_track}>
            {phaseSteps.map(({ id, width }, index) => (
              <li key={id} className={styles.phaseOverview_trackItem}>
                {index < phaseSteps.length - 1 ? (
                  <div className={styles.phaseOverview_stepConnector()} />
                ) : null}
                <div className={styles.phaseOverview_stepBlock}>
                  <Skeleton variant="circle" width={40} withA11y={false} />
                  <div className={styles.phaseOverview_stepText}>
                    <Skeleton width={width} height={14} withA11y={false} />
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className={styles.detailToc}>
        <div className={surfaceNav}>
          {sections.map(({ id, tocWidth }) => (
            <div key={id} className={surfaceItem()}>
              <Skeleton width={tocWidth} height={12} withA11y={false} />
            </div>
          ))}
        </div>
      </div>

      {sections.map(({ id, headingWidth, content }) => (
        <div key={id} className={styles.embeddedSection}>
          <div className={styles.cardHeader} data-section-heading>
            <Skeleton width={headingWidth} height={24} withA11y={false} />
          </div>

          {content}
        </div>
      ))}
    </SessionDetailFrame>
  </div>
);
