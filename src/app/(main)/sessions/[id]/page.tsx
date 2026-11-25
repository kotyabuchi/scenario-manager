import { SessionDetailRoute } from '../../recruitments/SessionDetailRoute';
import { resolveSessionReturnTo } from '../routeState';

export const metadata = {
  title: 'セッション詳細',
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
};

export default async function SessionDetailPage({
  params,
  searchParams,
}: PageProps) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  return (
    <SessionDetailRoute
      isStandalone
      id={id}
      backHref={resolveSessionReturnTo(query.returnTo)}
    />
  );
}
