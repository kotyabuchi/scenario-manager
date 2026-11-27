import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import {
  detailStoryArgs,
  ScenarioDetailPanelPreview,
} from '../[id]/_components/ScenarioDetailPanel/ScenarioDetailPanelPreview';
import ScenariosLayout from '../layout';
import { InterceptedDetailPresence } from './InterceptedDetailPresence';
import { ScenarioListPanel } from './ScenarioListPanel';
import { scenarios, systems, tags } from './ScenarioListPanel/fixtures';
import { useScenarioListFixture } from './ScenarioListPanel/useScenarioListFixture';

import type { Meta, StoryObj } from '@storybook/react';

const selectedScenario = detailStoryArgs.scenario;
const items = [selectedScenario, ...scenarios.slice(1)];

const TwoPane = () => {
  const listProps = useScenarioListFixture(items);

  return (
    <ScenariosLayout
      detail={
        <InterceptedDetailPresence>
          <ScenarioDetailPanelPreview {...detailStoryArgs} variant="pane" />
        </InterceptedDetailPresence>
      }
    >
      <ScenarioListPanel
        {...listProps}
        systems={systems}
        tags={tags}
        variant="compact"
        selectedScenarioId={selectedScenario.scenarioId}
        backHref="/scenarios"
      />
    </ScenariosLayout>
  );
};

const meta = {
  title: 'Pages/Scenarios/2ペイン',
  component: TwoPane,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: `/scenarios/${selectedScenario.scenarioId}` },
    },
    viewport: {
      options: {
        scenarioTwoPane1440: {
          name: 'PC 1440 × 900',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
        scenarioTwoPane1360: {
          name: 'PC 1360 × 900',
          styles: { width: '1360px', height: '900px' },
          type: 'desktop',
        },
      },
    },
  },
  decorators: [
    (Story) => (
      <PageStoryFrame>
        <Story />
      </PageStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'scenarioTwoPane1440', isRotated: false } },
} satisfies Meta<typeof TwoPane>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithoutAside: Story = {
  globals: { viewport: { value: 'scenarioTwoPane1360', isRotated: false } },
};
