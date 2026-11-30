import { CaretDown, Star } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import Link from 'next/link';
import { isNil } from 'ramda';

import * as styles from './styles';

import { Badge } from '@/components/elements/badge';
import { Card } from '@/components/elements/card/card';
import { underlineLabel } from '@/styles/interaction';

import type { ReviewWithUser } from '../interface';

type ReviewCardProps = {
  review: ReviewWithUser;
  isOwner: boolean;
  isHidden: boolean;
  isSpoilerExpanded: boolean;
  onToggleSpoiler: () => void;
  onHide: () => void;
  onShow: () => void;
};

const AVATAR_SIZE = 36;

/** シナリオのレビューと、投稿者・表示状態に応じた操作を表示する。 */
export const ReviewCard = ({
  review,
  isOwner,
  isHidden,
  isSpoilerExpanded,
  onToggleSpoiler,
  onHide,
  onShow,
}: ReviewCardProps) => {
  const { user, rating, role, openComment, spoilerComment } = review;

  return (
    <Card className={styles.reviewCard} padding="none">
      <div className={styles.reviewCard_header}>
        {!isHidden ? (
          <>
            <span className={styles.reviewCard_avatar} aria-hidden="true">
              {user.image ? (
                <Image
                  src={user.image}
                  alt=""
                  width={AVATAR_SIZE}
                  height={AVATAR_SIZE}
                  className={styles.reviewCard_avatarImage}
                />
              ) : (
                Array.from(user.nickname)[0]
              )}
            </span>
            <Link
              href={`/users/${user.userId}`}
              className={`group ${styles.reviewCard_userName}`}
            >
              <span className={underlineLabel}>{user.nickname}</span>
            </Link>
          </>
        ) : null}
        {!isNil(rating) ? (
          <span className={styles.reviewCard_rating}>
            <Star size={14} weight="fill" aria-hidden="true" />
            <span className={styles.srOnly}>評価</span>
            {rating.toFixed(1)}
          </span>
        ) : null}
        {!isHidden && !isNil(role) ? (
          <Badge size="xs" variant="subtle">
            {role}
          </Badge>
        ) : null}
        {/* 自分のレビューには操作を出さない（編集の画面はまだ無いため、押しても何も起きないボタンを置かない） */}
        {!isOwner ? (
          <button
            type="button"
            className={`group ${styles.reviewCard_actionText}`}
            // 同じ名前のボタンが並ぶので、どのレビューの操作かを名前に含める
            aria-label={`${user.nickname}さんのレビューを${isHidden ? '再表示' : '非表示'}`}
            onClick={isHidden ? onShow : onHide}
          >
            <span className={underlineLabel}>
              {isHidden ? '再表示' : '非表示'}
            </span>
          </button>
        ) : null}
      </div>

      {isHidden ? (
        <p className={styles.reviewCard_hiddenMessage}>
          このコメントは非表示中です
        </p>
      ) : (
        <>
          {!isNil(openComment) ? (
            <p className={styles.reviewCard_commentText}>{openComment}</p>
          ) : null}

          {!isNil(spoilerComment) ? (
            <>
              <button
                type="button"
                className={`group ${styles.reviewCard_spoilerToggle}`}
                aria-expanded={isSpoilerExpanded}
                onClick={onToggleSpoiler}
              >
                <CaretDown size={12} aria-hidden="true" />
                <span className={underlineLabel}>
                  {isSpoilerExpanded
                    ? 'ネタバレを非表示'
                    : 'ネタバレを表示する'}
                </span>
              </button>
              {isSpoilerExpanded ? (
                <p className={styles.reviewCard_commentText}>
                  {spoilerComment}
                </p>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </Card>
  );
};
