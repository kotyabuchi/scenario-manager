import { redirect } from 'next/navigation';
import { isNil } from 'ramda';

import { FeedbackBrowse } from './_components/FeedbackBrowse';
import { FeedbackShell } from './_components/FeedbackShell';
import { getFeedbackCounts } from './adapter';

import { getAppLogger } from '@/lib/logger';
import { createClient } from '@/lib/supabase/server';

import type { PropsWithChildren } from 'react';

export default async function FeedbackLayout({ children }: PropsWithChildren) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (isNil(user)) redirect('/');

  const [{ data: dbUser }, counts] = await Promise.all([
    supabase
      .from('users')
      .select('user_id')
      .eq('auth_user_id', user.id)
      .maybeSingle(),
    getFeedbackCounts(),
  ]);

  if (!counts.success) {
    getAppLogger(['app', 'feedback'])
      .error`フィードバックの件数を取得できませんでした: ${counts.error}`;
  }

  return (
    <FeedbackShell
      list={
        <FeedbackBrowse
          viewerId={dbUser?.user_id ?? null}
          counts={counts.success ? counts.data : null}
        />
      }
    >
      {children}
    </FeedbackShell>
  );
}
