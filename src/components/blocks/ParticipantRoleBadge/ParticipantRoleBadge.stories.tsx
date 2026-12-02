import { ParticipantRoleBadge } from './ParticipantRoleBadge';

import type { Meta, StoryObj } from '@storybook/nextjs-vite';

const meta = {
  title: 'Components/ParticipantRoleBadge',
  component: ParticipantRoleBadge,
  args: { participant: 'PLAYER' },
} satisfies Meta<typeof ParticipantRoleBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AllRoles: Story = {
  render: () => (
    <>
      <ParticipantRoleBadge participant="host" />{' '}
      <ParticipantRoleBadge participant="KEEPER" />{' '}
      <ParticipantRoleBadge participant="PLAYER" />{' '}
      <ParticipantRoleBadge participant="SPECTATOR" />
    </>
  ),
};
