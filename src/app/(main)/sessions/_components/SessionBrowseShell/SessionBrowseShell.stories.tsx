import { SessionPagePanel } from '../SessionPagePanel';
import { SessionBrowseShell } from './SessionBrowseShell';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/一覧/Components/SessionBrowseShell',
  component: SessionBrowseShell,
  parameters: {
    layout: 'fullscreen',
    nextjs: { navigation: { pathname: '/recruitments' } },
  },
  args: {
    basePath: '/recruitments',
    list: (
      <SessionPagePanel title="募集">
        <p>星降る夜の約束</p>
      </SessionPagePanel>
    ),
    children: null,
  },
} satisfies Meta<typeof SessionBrowseShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ListOnly: Story = {};
export const DetailOpen: Story = {
  args: { children: <h1>星降る夜の約束</h1> },
  parameters: {
    nextjs: {
      navigation: { pathname: '/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAV' },
    },
  },
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
};
