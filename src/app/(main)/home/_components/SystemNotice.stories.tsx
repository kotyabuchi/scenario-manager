import { sidebarStory } from '../styles';
import { SystemNotice } from './SystemNotice';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Home/ホーム/Components/SystemNotice',
  component: SystemNotice,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <div className={sidebarStory}>
        <BrowsePanel layout="filter">
          <Story />
        </BrowsePanel>
      </div>
    ),
  ],
} satisfies Meta<typeof SystemNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
