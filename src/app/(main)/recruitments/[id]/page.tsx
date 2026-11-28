import { SessionDetailRoute } from '../SessionDetailRoute';

export default async function RecruitmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <SessionDetailRoute id={id} isStandalone />;
}
