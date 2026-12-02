import { ScenarioDetailSkeleton } from './ScenarioDetailSkeleton';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Scenarios/詳細/Components/Loading',
  component: ScenarioDetailSkeleton,
  parameters: { layout: 'fullscreen' },
  globals: { viewport: { value: 'panelWide', isRotated: false } },
} satisfies Meta<typeof ScenarioDetailSkeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
