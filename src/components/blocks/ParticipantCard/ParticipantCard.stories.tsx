import { ParticipantCard, type ParticipantCardProps } from './ParticipantCard';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Blocks/ParticipantCard',
  component: ParticipantCard,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <ul>
        <Story />
      </ul>
    ),
  ],
} satisfies Meta<typeof ParticipantCard>;

export default meta;
type Story = StoryObj<ParticipantCardProps>;

export const WithImage: Story = {
  args: {
    name: 'はるか',
    image: '/storybook/avatar-haruka.jpg',
    participantType: 'KEEPER',
    isHost: true,
  },
};

export const WithInitialAndDetail: Story = {
  args: {
    name: '雨宮',
    participantType: 'PLAYER',
    detail: 'キャラシあり',
  },
};

export const Vacant: Story = {
  args: { variant: 'vacant' },
};
