import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import ScenariosLayout from '../layout';
import {
  detailStoryArgs,
  detailStoryVariants,
  ScenarioDetailPanelPreview,
} from './_components/ScenarioDetailPanel/ScenarioDetailPanelPreview';
import * as styles from './styles';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Scenarios/詳細',
  component: ScenarioDetailPanelPreview,
  args: { ...detailStoryArgs, variant: 'page' },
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
        <ScenariosLayout detail={null}>
          <div className={styles.pageContainer}>
            <div className={styles.pageLayout}>
              <Story />
            </div>
          </div>
        </ScenariosLayout>
      </PageStoryFrame>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof ScenarioDetailPanelPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

const mobileGlobals = {
  viewport: { value: 'smartphone390', isRotated: false },
};

export const Default: Story = {};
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
