import { LandingPage } from './LandingPage';

import { SystemMessage } from '@/components/blocks/SystemMessage';
import { JotaiProvider } from '@/components/providers/JotaiProvider';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Landing/トップ',
  component: LandingPage,
  parameters: {
    layout: 'fullscreen',
    nextjs: { navigation: { pathname: '/' } },
  },
  decorators: [
    (Story) => (
      <JotaiProvider>
        <SystemMessage />
        <Story />
      </JotaiProvider>
    ),
  ],
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
} satisfies Meta<typeof LandingPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Guest: Story = {
  args: { isAuthenticated: false },
};

export const LoggedIn: Story = {
  args: { isAuthenticated: true },
};

export const GuestMobile: Story = {
  ...Guest,
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};

export const LoggedInMobile: Story = {
  ...LoggedIn,
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
