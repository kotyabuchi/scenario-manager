import { notFound } from 'next/navigation';

import { SessionDetailPageContent } from '../sessions/[id]/_components/SessionDetailPageContent';
import { SessionNotFoundError } from '../sessions/[id]/adapter';
import { loadSessionDetailView } from '../sessions/[id]/viewModel';

import type { Route } from 'next';

export const SessionDetailRoute = async ({
  id,
  backHref,
  isStandalone = false,
}: {
  id: string;
  backHref: string;
  isStandalone?: boolean;
}) => {
  const result = await loadSessionDetailView(id);
  if (!result.success) {
    if (result.error instanceof SessionNotFoundError) notFound();
    throw result.error;
  }
  return (
    <SessionDetailPageContent
      {...result.data}
      backHref={backHref as Route}
      isStandalone={isStandalone}
    />
  );
};
