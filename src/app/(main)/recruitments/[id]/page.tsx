import { notFound } from 'next/navigation';

import { SessionDetailRoute } from '../../sessions/[id]/_components/SessionDetailRoute';
import { getSessionListPath } from '../../sessions/routeState';

export default async function RecruitmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (getSessionListPath(`/recruitments/${id}`) !== '/recruitments') notFound();
  return <SessionDetailRoute id={id} />;
}
