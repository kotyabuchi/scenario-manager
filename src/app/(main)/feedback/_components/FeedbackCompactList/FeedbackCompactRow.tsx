import { CaretUp } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { buildFeedbackDetailHref } from '../../feedbackSearchUrl';
import { getCategoryLabel, getStatusLabel } from '../../helpers';
import * as styles from './styles';

import { underlineLabel } from '@/styles/interaction';

import type { Ref } from 'react';
import type { FeedbackWithUser } from '../../interface';

type FeedbackCompactRowProps = {
  feedback: Pick<
    FeedbackWithUser,
    'feedbackId' | 'title' | 'category' | 'status' | 'voteCount'
  >;
  listQuery: string;
  isSelected: boolean;
  ref?: Ref<HTMLAnchorElement>;
};

/** 投稿の概要と、詳細へ移動するリンクを表示する。 */
export const FeedbackCompactRow = ({
  feedback,
  listQuery,
  isSelected,
  ref,
}: FeedbackCompactRowProps) => (
  <li className={styles.row}>
    <span className={styles.votes}>
      <CaretUp size={12} weight="bold" aria-hidden="true" />
      <span className={styles.srOnly}>投票</span>
      <strong>{feedback.voteCount}</strong>
      <span className={styles.srOnly}>票</span>
    </span>
    <div className={styles.rowContent}>
      <span className={styles.metadata}>
        {getCategoryLabel(feedback.category)}・{getStatusLabel(feedback.status)}
      </span>
      <Link
        ref={ref}
        href={buildFeedbackDetailHref(feedback.feedbackId, listQuery)}
        prefetch={false}
        aria-current={isSelected ? 'page' : undefined}
        className={styles.titleLink}
      >
        <span className={underlineLabel}>{feedback.title}</span>
      </Link>
    </div>
  </li>
);
