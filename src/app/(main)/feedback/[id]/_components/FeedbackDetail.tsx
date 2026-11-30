import { useId } from 'react';
import { ArrowLeft } from '@phosphor-icons/react/ssr';
import Link from 'next/link';

import { buildFeedbackIndexHref } from '../../feedbackSearchUrl';
import { ActionSection } from './ActionSection';
import { AdminSection } from './AdminSection';
import { CommentSection } from './CommentSection';
import { FeedbackDetailHeader } from './FeedbackDetailHeader';
import { MergedFeedbacks } from './MergedFeedbacks';
import * as styles from './styles';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';
import { Button } from '@/components/elements/button/button';

import type { FeedbackDetail as FeedbackDetailData } from '../../interface';

type FeedbackDetailProps = {
  feedback: FeedbackDetailData;
  isAuthor: boolean;
  isLoggedIn: boolean;
  isModerator: boolean;
  listQuery: string;
};

/** 投稿の見出し・本文・コメントと、運営用の列を組み立てる。 */
export const FeedbackDetail = ({
  feedback,
  isAuthor,
  isLoggedIn,
  isModerator,
  listQuery,
}: FeedbackDetailProps) => {
  const headingId = useId();
  const paragraphs = feedback.description.trim().split(/\r?\n(?:[ \t]*\r?\n)+/);
  const listHref = buildFeedbackIndexHref(listQuery);

  return (
    <BrowsePanel
      layout="detail"
      detailLayout="withIntro"
      aria-labelledby={headingId}
    >
      <article>
        <div className={styles.detail_intro}>
          <div className={styles.detail_back}>
            <Button variant="ghost" status="secondary" size="sm" asChild>
              <Link href={listHref} scroll={false}>
                <ArrowLeft size={16} aria-hidden="true" />
                一覧へ
              </Link>
            </Button>
          </div>
          <FeedbackDetailHeader
            feedback={feedback}
            headingId={headingId}
            isModerator={isModerator}
          />
          <ActionSection
            feedbackId={feedback.feedbackId}
            isAuthor={isAuthor}
            status={feedback.status}
            feedback={{
              category: feedback.category,
              title: feedback.title,
              description: feedback.description,
            }}
          />
        </div>
        <div className={styles.detail_body} data-browse-panel-detail-body>
          <div className={styles.detail_description}>
            {paragraphs.map((paragraph, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: 本文は一括で置き換わり、同じ段落が複数回現れる場合がある。
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <MergedFeedbacks feedback={feedback} listQuery={listQuery} />
          <CommentSection
            feedbackId={feedback.feedbackId}
            comments={feedback.comments}
            isLoggedIn={isLoggedIn}
          />
        </div>
        {isModerator ? (
          // 詳細のペイン（region）の中にあるので、aside ではなく section にする（aside は入れ子にできない）
          <section className={styles.detail_aside} aria-label="運営向け情報">
            <AdminSection
              feedbackId={feedback.feedbackId}
              currentStatus={feedback.status}
              currentPriority={feedback.priority}
              currentAdminNote={feedback.adminNote}
            />
          </section>
        ) : null}
      </article>
    </BrowsePanel>
  );
};
