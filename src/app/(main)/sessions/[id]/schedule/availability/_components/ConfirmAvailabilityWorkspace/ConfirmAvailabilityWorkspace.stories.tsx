import page from '../../../confirm/ScheduleConfirmPage.stories';
import { ConfirmAvailabilityWorkspace } from './ConfirmAvailabilityWorkspace';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Pages/Sessions/日程の確定/Components/ConfirmAvailabilityWorkspace',
  component: ConfirmAvailabilityWorkspace,
  args: page.args,
} satisfies Meta<typeof ConfirmAvailabilityWorkspace>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390' } },
};
