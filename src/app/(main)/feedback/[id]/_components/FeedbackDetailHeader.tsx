import { categoryMarker } from '../../_components/feedbackCategoryStyles';
import { VoteButton } from '../../_components/VoteButton';
import { getCategoryLabel, getStatusLabel } from '../../helpers';
import * as styles from './styles';

import { FeedbackPriorities } from '@/db/enum';
import { formatCompactDateJst } from '@/lib/formatters';

import type { FeedbackDetail } from '../../interface';

type FeedbackDetailHeaderProps = {
  feedback: Pick<
    FeedbackDetail,
    | 'feedbackId'
    | 'voteCount'
    | 'hasVoted'
    | 'status'
    | 'category'
    | 'priority'
    | 'title'
    | 'user'
    | 'createdAt'
    | 'updatedAt'
  >;
  headingId: string;
  isModerator: boolean;
};

/** 投稿タイトルの横に投票と、閲覧者に応じた投稿の属性を表示する。 */
export const FeedbackDetailHeader = ({
  feedback,
  headingId,
  isModerator,
}: FeedbackDetailHeaderProps) => {
  const { status, category, priority, title, user, createdAt, updatedAt } =
    feedback;

  return (
    <header className={styles.detailHeader}>
      <VoteButton
        feedbackId={feedback.feedbackId}
        initialHasVoted={feedback.hasVoted}
        initialVoteCount={feedback.voteCount}
        size="large"
      />
      <div className={styles.detailHeader_copy}>
        <div className={styles.detailHeader_badges}>
          <span className={styles.detailHeader_status(status)}>
            {getStatusLabel(status)}
          </span>
          <span className={styles.detailHeader_category}>
            <span aria-hidden="true" className={categoryMarker({ category })} />
            {getCategoryLabel(category)}
          </span>
          {isModerator && priority ? (
            <span className={styles.detailHeader_priority}>
              優先度 {FeedbackPriorities[priority].label}
            </span>
          ) : null}
        </div>
        <h1 id={headingId} className={styles.detailHeader_title}>
          {title}
        </h1>
        <div className={styles.detailHeader_metadata}>
          <span>{user.nickname}</span>
          <span>
            <time dateTime={createdAt}>{formatCompactDateJst(createdAt)}</time>
            に投稿
          </span>
          <span>
            最終更新{' '}
            <time dateTime={updatedAt}>{formatCompactDateJst(updatedAt)}</time>
          </span>
        </div>
      </div>
    </header>
  );
};
