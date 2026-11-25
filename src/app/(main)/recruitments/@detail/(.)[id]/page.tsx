import { SessionDetailPresence } from '../../../sessions/_components/SessionWorkspace/SessionWorkspaceContext';
import { resolveSessionReturnTo } from '../../../sessions/routeState';
import { SessionDetailRoute } from '../../SessionDetailRoute';
export default async function InterceptedRecruitmentDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const backHref = resolveSessionReturnTo(query.returnTo, '/recruitments');
  return (
    <SessionDetailPresence>
      <SessionDetailRoute id={id} backHref={backHref} />
    </SessionDetailPresence>
  );
}
