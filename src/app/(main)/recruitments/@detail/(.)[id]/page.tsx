import { SessionDetailPresence } from '../../../sessions/_components/SessionWorkspace/SessionWorkspaceContext';
import { SessionDetailRoute } from '../../SessionDetailRoute';

export default async function InterceptedRecruitmentDetail({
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
