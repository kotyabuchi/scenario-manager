import { notFound } from 'next/navigation';

import {
  toggleFavoriteForCurrentUserAction,
  togglePlayedForCurrentUserAction,
} from '../actions';
import { getScenarioDetailSections } from '../sections';
import * as styles from '../styles';
import { getScenarioDetailViewModel } from '../viewModel';
import {
  ScenarioDetailPanel,
  type ScenarioDetailPanelProps,
} from './ScenarioDetailPanel';

type ScenarioDetailViewProps = {
  id: string;
  variant?: ScenarioDetailPanelProps['variant'];
};

/** 単独ページとインターセプトルートで詳細の表示データと操作を組み立てる。 */
export const ScenarioDetailView = async ({
  id,
  variant = 'page',
}: ScenarioDetailViewProps) => {
  const viewModel = await getScenarioDetailViewModel(id);
  if (!viewModel) notFound();

  const sections = getScenarioDetailSections(viewModel.scenario);
  const onToggleFavorite = toggleFavoriteForCurrentUserAction.bind(null, id);
  const onTogglePlayed = togglePlayedForCurrentUserAction.bind(null, id);

  const panel = (
    <ScenarioDetailPanel
      {...viewModel}
      sections={sections}
      onToggleFavorite={onToggleFavorite}
      onTogglePlayed={onTogglePlayed}
      variant={variant}
    />
  );

  return variant === 'pane' ? (
    panel
  ) : (
    <div className={styles.pageContainer}>
      <div className={styles.pageLayout}>{panel}</div>
    </div>
  );
};
