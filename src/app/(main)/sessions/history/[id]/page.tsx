import { notFound } from 'next/navigation';

import { SessionDetailRoute } from '../../[id]/_components/SessionDetailRoute';
import { getSessionListPath } from '../../routeState';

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
  if (getSessionListPath(`/sessions/history/${id}`) !== '/sessions/history')
    notFound();
  return <SessionDetailRoute id={id} />;
}
