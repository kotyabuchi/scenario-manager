import { FeedbackDetail } from './_components/FeedbackDetail';
import { getFeedbackDetailViewModel } from './loadDetailViewModel';

import type { Metadata } from 'next';
import type { SearchParams } from 'nuqs/server';

export const metadata: Metadata = {
  title: 'フィードバック詳細',
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParams>;
};

export default async function FeedbackDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { id } = await params;
  const viewModel = await getFeedbackDetailViewModel(id, searchParams);

  return <FeedbackDetail key={id} {...viewModel} />;
}
