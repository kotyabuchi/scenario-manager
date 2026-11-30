import { useId } from 'react';
import { GitMerge } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { isNil } from 'ramda';

import { buildFeedbackDetailHref } from '../../feedbackSearchUrl';
import * as styles from './styles';

import type { FeedbackDetail } from '../../interface';

type MergedFeedbacksProps = {
  feedback: Pick<FeedbackDetail, 'status' | 'mergedIntoId' | 'mergedFeedbacks'>;
  listQuery: string;
};

/** 統合元の投稿へのリンクを並べ、重複投稿からは統合先を案内する。 */
export const MergedFeedbacks = ({
  feedback,
  listQuery,
}: MergedFeedbacksProps) => {
  const headingId = useId();
  const { status, mergedIntoId, mergedFeedbacks } = feedback;
  const hasMergeTarget = status === 'DUPLICATE' && !isNil(mergedIntoId);

  if (mergedFeedbacks.length === 0 && !hasMergeTarget) return null;

  return (
    <div className={styles.mergedFeedbacks}>
      {hasMergeTarget ? (
        <p className={styles.mergedFeedbacks_heading}>
          <GitMerge size={18} aria-hidden="true" />
          <span>この投稿は統合されました</span>
          <Link
            href={buildFeedbackDetailHref(mergedIntoId, listQuery)}
            className={styles.mergedFeedbacks_link}
          >
            統合先を見る
          </Link>
        </p>
      ) : null}
      {mergedFeedbacks.length > 0 ? (
        <section aria-labelledby={headingId}>
          <h2 id={headingId} className={styles.mergedFeedbacks_heading}>
            <GitMerge size={18} aria-hidden="true" />
            統合された投稿
          </h2>
          <ul className={styles.mergedFeedbacks_list}>
            {mergedFeedbacks.map(({ feedbackId, title }) => (
              <li key={feedbackId}>
                <Link
                  href={buildFeedbackDetailHref(feedbackId, listQuery)}
                  className={styles.mergedFeedbacks_link}
                >
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
};
