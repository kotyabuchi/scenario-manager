import { SessionDetailRoute } from '../../../recruitments/SessionDetailRoute';
import { SessionDetailPresence } from '../../_components/SessionWorkspace/SessionWorkspaceContext';
import { resolveSessionReturnTo } from '../../routeState';
export default async function InterceptedSessionDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const backHref = resolveSessionReturnTo(query.returnTo, '/sessions');
  return (
    <SessionDetailPresence>
      <SessionDetailRoute id={id} backHref={backHref} />
    </SessionDetailPresence>
  );
}
