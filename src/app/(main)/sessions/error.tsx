'use client';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div role="alert">
      <p>セッションの取得に失敗しました</p>
      <button type="button" onClick={reset}>
        再試行
      </button>
    </div>
  );
}
