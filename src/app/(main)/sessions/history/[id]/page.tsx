import { SessionDetailRoute } from '../../../recruitments/SessionDetailRoute';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'セッション詳細',
};

export default async function SessionHistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SessionDetailRoute id={id} isStandalone />;
}
