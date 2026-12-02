import { PageStoryFrame } from '../../../../../.storybook/components/PageStoryFrame';
import UserProfileLoading from './loading';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Users/プロフィール/Components/Loading',
  component: UserProfileLoading,
  parameters: {
    layout: 'fullscreen',
    nextjs: {
      appDirectory: true,
      navigation: { pathname: '/users/01HKEEPER00000000000000001' },
    },
  },
  decorators: [
    (Story) => (
      <PageStoryFrame>
        <Story />
      </PageStoryFrame>
    ),
  ],
} satisfies Meta<typeof UserProfileLoading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
