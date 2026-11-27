import { InterceptedDetailPresence } from '../../_components/InterceptedDetailPresence';
import { ScenarioDetailView } from '../../[id]/_components/ScenarioDetailView';

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function InterceptedScenarioDetailPage({
  params,
}: PageProps) {
  const { id } = await params;
  return (
    <InterceptedDetailPresence>
      <ScenarioDetailView id={id} variant="pane" />
    </InterceptedDetailPresence>
  );
}
