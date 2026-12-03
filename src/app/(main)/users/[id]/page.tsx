import { notFound } from 'next/navigation';
import { isNil } from 'ramda';

import { UserProfileSummary } from './_components/UserProfileSummary';
import { getUserById } from './adapter';
import * as styles from './styles';

import type { Metadata } from 'next';
import type { UserProfilePageProps } from './interface';

export async function generateMetadata({
  params,
}: UserProfilePageProps): Promise<Metadata> {
  const { id } = await params;
  const result = await getUserById(id);

  if (!result.success || isNil(result.data)) {
    return {
      title: 'ユーザーが見つかりません',
    };
  }

  return {
    title: `${result.data.nickname}のプロフィール`,
    description: result.data.bio ?? undefined,
  };
}

export default async function UserProfilePage({
  params,
}: UserProfilePageProps) {
  const { id } = await params;
  const result = await getUserById(id);
  if (!result.success || isNil(result.data)) {
    notFound();
  }

  const { nickname, userName, bio } = result.data;

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{nickname}のプロフィール</h1>

      <div className={styles.content}>
        <section className={styles.section}>
          <UserProfileSummary
            nickname={nickname}
            userName={userName}
            bio={bio}
          />
        </section>
      </div>
    </div>
  );
}
