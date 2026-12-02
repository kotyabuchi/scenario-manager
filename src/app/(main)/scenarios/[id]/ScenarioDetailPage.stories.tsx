import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import { ScenarioListPanel } from '../_components/ScenarioListPanel';
import {
  scenarios,
  systems,
  tags,
} from '../_components/ScenarioListPanel/fixtures';
import { useScenarioListFixture } from '../_components/ScenarioListPanel/useScenarioListFixture';
import { ScenarioShell } from '../_components/ScenarioShell';
import {
  detailStoryArgs,
  detailStoryVariants,
  ScenarioDetailPanelPreview,
} from './_components/ScenarioDetailPanel/ScenarioDetailPanelPreview';
import { ScenarioDetailSkeleton } from './_components/ScenarioDetailSkeleton';

import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps } from 'react';

type ScenarioDetailPagePreviewProps = ComponentProps<
  typeof ScenarioDetailPanelPreview
> & { isLoading?: boolean };

const ScenarioDetailPagePreview = ({
  isLoading,
  ...args
}: ScenarioDetailPagePreviewProps) => {
  const items = [args.scenario, ...scenarios.slice(1)];
  const listProps = useScenarioListFixture(items);

  return (
    <ScenarioShell
      list={
        <ScenarioListPanel
          {...listProps}
          systems={systems}
          tags={tags}
          variant="compact"
          selectedScenarioId={args.scenario.scenarioId}
        />
      }
    >
      {isLoading ? (
        <ScenarioDetailSkeleton />
      ) : (
        <ScenarioDetailPanelPreview {...args} />
      )}
    </ScenarioShell>
  );
};

const meta = {
  title: 'Pages/Scenarios/詳細',
  component: ScenarioDetailPagePreview,
  args: detailStoryArgs,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: `/scenarios/${detailStoryArgs.scenario.scenarioId}`,
      },
    },
  },
  decorators: [
    (Story, { args }) => (
      <PageStoryFrame {...(args.isLoggedIn ? {} : { user: null })}>
        <Story />
      </PageStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof ScenarioDetailPagePreview>;

export default meta;
type Story = StoryObj<typeof meta>;

const mobileGlobals = {
  viewport: { value: 'smartphone390', isRotated: false },
};

export const Default: Story = {};
export const Loading: Story = { args: { isLoading: true } };
export const MobileLoading: Story = { ...Loading, globals: mobileGlobals };
export const NoImage: Story = { args: detailStoryVariants.noImage };
export const NoReviews: Story = { args: detailStoryVariants.noReviews };
export const NoSessions: Story = { args: detailStoryVariants.noSessions };
export const LongContent: Story = { args: detailStoryVariants.longContent };
export const LoggedOut: Story = { args: detailStoryVariants.loggedOut };
export const Played: Story = { args: detailStoryVariants.played };

export const Mobile: Story = { globals: mobileGlobals };
export const MobileNoImage: Story = { ...NoImage, globals: mobileGlobals };
export const MobileNoReviews: Story = { ...NoReviews, globals: mobileGlobals };
export const MobileNoSessions: Story = {
  ...NoSessions,
  globals: mobileGlobals,
};
export const MobileLongContent: Story = {
  ...LongContent,
  globals: mobileGlobals,
};
export const MobileLoggedOut: Story = { ...LoggedOut, globals: mobileGlobals };
export const MobilePlayed: Story = { ...Played, globals: mobileGlobals };
