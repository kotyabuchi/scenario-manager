import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import ScenariosLayout from '../layout';
import detailMeta from './_components/ScenarioDetailPanel/ScenarioDetailPanel.stories';
import { ScenarioDetailToc } from './_components/ScenarioDetailToc';
import { getScenarioDetailSections } from './sections';
import * as styles from './styles';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Scenarios/詳細',
  component: detailMeta.component,
  render: detailMeta.render,
  args: { ...detailMeta.args, variant: 'page', backHref: '/scenarios' },
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/scenarios/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  decorators: [
    (Story, context) => {
      const sections = getScenarioDetailSections(context.args.scenario);
      return (
        <PageStoryFrame>
          <ScenariosLayout detail={null}>
            <div className={styles.pageContainer}>
              <div className={styles.pageLayout}>
                <div className={styles.pageMain}>
                  <ScenarioDetailToc sections={sections} variant="mobile" />
                  <Story />
                </div>
                <ScenarioDetailToc sections={sections} variant="desktop" />
              </div>
            </div>
          </ScenariosLayout>
        </PageStoryFrame>
      );
    },
  ],
} satisfies Meta<typeof detailMeta.component>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
