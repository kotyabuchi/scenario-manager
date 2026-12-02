import { SessionPhaseStepper } from './SessionPhaseStepper';

import { BrowsePanel } from '@/components/blocks/BrowsePanel';
import { SessionPhases } from '@/db/enum';

import type { Meta, StoryObj } from '@storybook/react';

const phases = [
  SessionPhases.RECRUITING.value,
  SessionPhases.PREPARATION.value,
  SessionPhases.IN_PROGRESS.value,
  SessionPhases.COMPLETED.value,
  SessionPhases.CANCELLED.value,
] as const;

const meta = {
  title: 'Pages/Sessions/詳細/Components/SessionPhaseStepper',
  component: SessionPhaseStepper,
  tags: ['autodocs'],
  args: { phase: SessionPhases.RECRUITING.value },
  decorators: [
    (Story) => (
      <BrowsePanel layout="detail">
        <Story />
      </BrowsePanel>
    ),
  ],
} satisfies Meta<typeof SessionPhaseStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Recruiting: Story = {};
export const Preparation: Story = {
  args: { phase: SessionPhases.PREPARATION.value },
};
export const InProgress: Story = {
  args: { phase: SessionPhases.IN_PROGRESS.value },
};
export const Completed: Story = {
  args: { phase: SessionPhases.COMPLETED.value },
};
export const Cancelled: Story = {
  args: { phase: SessionPhases.CANCELLED.value },
};
export const AllPhases: Story = {
  render: () => (
    <>
      {phases.map((phase) => (
        <SessionPhaseStepper key={phase} phase={phase} />
      ))}
    </>
  ),
};
export const Mobile: Story = {
  ...Preparation,
  globals: { viewport: { value: 'smartphone390', isRotated: false } },
};
