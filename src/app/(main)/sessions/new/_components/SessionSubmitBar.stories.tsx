import { FormProvider, useForm } from 'react-hook-form';

import { SessionSubmitBar } from './SessionSubmitBar';

import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps } from 'react';
import type { SessionFormInput } from '../schema';

type SubmitBarStoryProps = ComponentProps<typeof SessionSubmitBar> & {
  participantType?: SessionFormInput['creatorParticipantType'];
};

const meta = {
  title: 'Pages/Sessions/作成/Components/SessionSubmitBar',
  component: SessionSubmitBar,
  parameters: { layout: 'padded' },
  args: { isSubmitting: false },
  render: function Render({ participantType, ...args }) {
    const methods = useForm<SessionFormInput>({
      defaultValues: { creatorParticipantType: participantType ?? 'KEEPER' },
    });
    return (
      <FormProvider {...methods}>
        <SessionSubmitBar {...args} />
      </FormProvider>
    );
  },
} satisfies Meta<SubmitBarStoryProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Spectator: Story = { args: { participantType: 'SPECTATOR' } };

export const Submitting: Story = { args: { isSubmitting: true } };
