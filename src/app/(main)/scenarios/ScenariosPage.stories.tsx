import { PageStoryFrame } from '../../../../.storybook/components/PageStoryFrame';
import { ScenarioListPanel } from './_components/ScenarioListPanel';
import {
  scenarios,
  systems,
  tags,
} from './_components/ScenarioListPanel/fixtures';
import { useScenarioListFixture } from './_components/ScenarioListPanel/useScenarioListFixture';
import * as styles from './_components/styles';
import ScenariosLayout from './layout';

import type { Meta, StoryObj } from '@storybook/react';
import type { ScenarioWithRelations } from './interface';

const ScenariosPagePreview = ({
  items = scenarios,
  isLoading = false,
}: {
  items?: ScenarioWithRelations[];
  isLoading?: boolean;
}) => {
  const listProps = useScenarioListFixture(items, false);
  return (
    <div className={styles.pageContainer}>
      <ScenarioListPanel
        systems={systems}
        tags={tags}
        {...listProps}
        isLoading={isLoading}
      />
    </div>
  );
};

const meta = {
  title: 'Pages/Scenarios/一覧',
  component: ScenariosPagePreview,
  parameters: {
    layout: 'fullscreen',
    nextjs: { appDirectory: true, navigation: { pathname: '/scenarios' } },
  },
  decorators: [
    (Story, { parameters }) => (
      <PageStoryFrame searchParams={parameters.searchParams ?? ''}>
        <ScenariosLayout detail={null}>
          <Story />
        </ScenariosLayout>
      </PageStoryFrame>
    ),
  ],
  // PC の広い幅では左に常設の絞り込みパネル、狭い幅では「絞り込み」ボタン（シート）になる
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof ScenariosPagePreview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
/** 条件を指定済み（チェック・スライダーの復元と「フィルターをクリア」） */
export const WithActiveFilters: Story = {
  parameters: {
    searchParams: '?systems=coc7,coc6&minPlayer=2&maxPlayer=4',
  },
};
export const Empty: Story = { args: { items: [] } };
export const Loading: Story = { args: { isLoading: true } };
/** スマホ幅: 絞り込みは見出し行の「絞り込み」ボタンからシートで開く */
export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
