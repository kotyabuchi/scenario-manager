import { FormProvider, useForm } from 'react-hook-form';
import { mocked } from 'storybook/test';

import { searchUsersAction } from '../../actions';
import { ParticipantsSection } from './ParticipantsSection';

import { ParticipantTypes } from '@/db/enum';
import { ok } from '@/types/result';

import type { Meta, StoryObj } from '@storybook/react';
import type { UserSummary } from '../../actions';
import type { SessionFormInput } from '../../schema';

const invitedUsers: UserSummary[] = [
  {
    user_id: '01J00000000000000000000001',
    user_name: 'amamiya',
    nickname: '雨宮',
    image: null,
  },
  {
    user_id: '01J00000000000000000000002',
    user_name: 'kuro',
    nickname: 'kuro',
    image: null,
  },
];

const meta = {
  title: 'Pages/Sessions/作成/Components/ParticipantsSection',
  component: ParticipantsSection,
  render: function Render(args) {
    const form = useForm<SessionFormInput>({
      defaultValues: {
        creatorParticipantType: ParticipantTypes.KEEPER.value,
        invitedMembers: [],
      },
    });

    return (
      <FormProvider {...form}>
        <form>
          <ParticipantsSection {...args} />
        </form>
      </FormProvider>
    );
  },
} satisfies Meta<typeof ParticipantsSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = { name: '空' };

export const WithInvitations: Story = {
  name: '招待あり',
  beforeEach: () => {
    mocked(searchUsersAction).mockResolvedValue(ok(invitedUsers));
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole('combobox', { name: 'メンバーを招待' });
    await userEvent.type(input, 'amamiya');
    await userEvent.click(await canvas.findByRole('option', { name: /雨宮/ }));
    await userEvent.type(input, 'kuro');
    await userEvent.click(await canvas.findByRole('option', { name: /kuro/ }));
  },
};
