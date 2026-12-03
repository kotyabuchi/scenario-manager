'use client';

import { Button } from '@/components/elements/button/button';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert">
      <p>公開プロフィールの取得に失敗しました</p>
      <Button type="button" onClick={reset}>
        再試行
      </Button>
    </div>
  );
}
