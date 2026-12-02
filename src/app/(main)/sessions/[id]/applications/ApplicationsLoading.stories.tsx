import {
  PageStoryFrame,
  pageStoryUser,
} from '../../../../../../.storybook/components/PageStoryFrame';
import ApplicationsLoading from './loading';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/参加申請管理',
  component: ApplicationsLoading,
  decorators: [
    (Story) => (
      <PageStoryFrame user={pageStoryUser}>
        <Story />
      </PageStoryFrame>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    nextjs: { navigation: { pathname: '/sessions/example/applications' } },
  },
} satisfies Meta<typeof ApplicationsLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {};
export const LoadingMobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
