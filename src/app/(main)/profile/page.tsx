import { ArrowSquareOut } from '@phosphor-icons/react/ssr';
import { redirect } from 'next/navigation';
import { isNil } from 'ramda';

import { ProfileEditFormWrapper } from './_components';
import { getUserByAuthUserId } from './adapter';
import * as styles from './styles';

import { LoginRequired } from '@/components/blocks/AuthPrompt';
import { LinkButton } from '@/components/elements/link-button';
import { createClient } from '@/lib/supabase/server';

export const metadata = {
  title: 'プロフィール設定',
  description: 'プロフィールを編集します',
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (isNil(authUser)) {
    return (
      <LoginRequired
        title={metadata.title}
        message="プロフィールを編集するにはログインが必要です"
      />
    );
  }

  const result = await getUserByAuthUserId(authUser.id);
  if (!result.success || isNil(result.data)) {
    redirect('/');
  }

  const user = result.data;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>プロフィール設定</h1>
        <LinkButton
          href={`/users/${user.userId}`}
          variant="ghost"
          status="primary"
          size="sm"
        >
          <ArrowSquareOut size={16} aria-hidden="true" />
          公開プロフィールを見る
        </LinkButton>
      </div>

      <div className={styles.content}>
        <section className={styles.section}>
          <ProfileEditFormWrapper user={user} />
        </section>

        {/* 将来実装: 通知設定セクション */}
        {/* 将来実装: その他設定項目 */}
      </div>
    </div>
  );
}
