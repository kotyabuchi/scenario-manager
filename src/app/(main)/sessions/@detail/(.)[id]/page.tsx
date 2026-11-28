import { SessionDetailRoute } from '../../../recruitments/SessionDetailRoute';
import { SessionDetailPresence } from '../../_components/SessionWorkspace/SessionWorkspaceContext';

export default async function InterceptedSessionDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <SessionDetailPresence>
      <SessionDetailRoute id={id} />
    </SessionDetailPresence>
  );
}
