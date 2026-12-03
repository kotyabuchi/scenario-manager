import { ToolsSection } from './ToolsSection';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/詳細/Components/ToolsSection',
  component: ToolsSection,
  args: {
    links: [],
    userRole: 'manager',
    sessionId: '01HSESSION0000000000000001',
  },
} satisfies Meta<typeof ToolsSection>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Empty: Story = { name: '空' };
export const Guest: Story = { name: '未参加', args: { userRole: 'guest' } };
export const LongLink: Story = {
  name: '長いリンク',
  args: {
    links: [
      {
        linkId: '01HLINK000000000000000001',
        sessionId: '01HSESSION0000000000000001',
        linkType: 'OTHER',
        url: 'https://example.com/a-very-long-path-for-the-session-room',
        label: '会場のリンク',
        createdAt: '2026-02-01T10:00:00Z',
        updatedAt: '2026-02-01T10:00:00Z',
      },
    ],
  },
};
