import page from '../../SubmitAvailabilityPage.stories';
import { SubmitAvailabilityWorkspace } from './SubmitAvailabilityWorkspace';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title:
    'Pages/Sessions/スケジュールの提出/Components/SubmitAvailabilityWorkspace',
  component: SubmitAvailabilityWorkspace,
  args: page.args,
} satisfies Meta<typeof SubmitAvailabilityWorkspace>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Mobile: Story = {
  globals: { viewport: { value: 'smartphone390' } },
};
