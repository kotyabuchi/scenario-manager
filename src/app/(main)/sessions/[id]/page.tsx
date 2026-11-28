import { SessionDetailRoute } from '../../recruitments/SessionDetailRoute';

export const metadata = {
  title: 'セッション詳細',
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function SessionDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <SessionDetailRoute id={id} isStandalone />;
}
