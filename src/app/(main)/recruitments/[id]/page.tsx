import { resolveSessionReturnTo } from '../../sessions/routeState';
import { SessionDetailRoute } from '../SessionDetailRoute';
export default async function RecruitmentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <SessionDetailRoute
      isStandalone
      id={id}
      backHref={resolveSessionReturnTo(query.returnTo, '/recruitments')}
    />
  );
}
