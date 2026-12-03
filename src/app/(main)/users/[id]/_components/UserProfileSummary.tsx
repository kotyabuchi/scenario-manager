import * as styles from '../styles';

import type { UserRow } from '@/db/helpers';

type UserProfileSummaryProps = Pick<UserRow, 'nickname' | 'userName' | 'bio'>;

/** 公開プロフィールに表示する基本情報。 */
export const UserProfileSummary = ({
  nickname,
  userName,
  bio,
}: UserProfileSummaryProps) => (
  <div className={styles.summary}>
    <strong>{nickname}</strong>
    <p>@{userName}</p>
    {bio ? <p className={styles.summary_bio}>{bio}</p> : null}
  </div>
);
