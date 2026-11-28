import { notFound } from 'next/navigation';

import { SessionDetailContent } from '../sessions/[id]/_components/SessionDetailContent';
import { SessionNotFoundError } from '../sessions/[id]/adapter';
import { loadSessionDetailView } from '../sessions/[id]/viewModel';

export const SessionDetailRoute = async ({
  id,
  isStandalone = false,
}: {
  id: string;
  isStandalone?: boolean;
}) => {
  const result = await loadSessionDetailView(id);
  if (!result.success) {
    if (result.error instanceof SessionNotFoundError) notFound();
    throw result.error;
  }
  return <SessionDetailContent {...result.data} isStandalone={isStandalone} />;
};
