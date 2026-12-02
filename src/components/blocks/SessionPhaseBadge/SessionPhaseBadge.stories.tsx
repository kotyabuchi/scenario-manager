import { SessionPhaseBadge } from './SessionPhaseBadge';

import { SessionPhases } from '@/db/enum';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const meta = {
  title: 'Components/SessionPhaseBadge',
  component: SessionPhaseBadge,
  args: { phase: 'RECRUITING' },
} satisfies Meta<typeof SessionPhaseBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllPhases: Story = {
  render: () => (
    <>
      {Object.values(SessionPhases).map(({ value }) => (
        <SessionPhaseBadge key={value} phase={value} />
      ))}
    </>
  ),
};
