import { expect, userEvent, within } from '@storybook/test';

import { FeedbackPostAction } from './FeedbackPostAction';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Layouts/DesktopHeader/FeedbackPostAction',
  component: FeedbackPostAction,
} satisfies Meta<typeof FeedbackPostAction>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole('button', { name: 'フィードバックを送る' }),
    );
    const body = within(canvasElement.ownerDocument.body);
    await expect(
      await body.findByRole('dialog', { name: 'フィードバックを送る' }),
    ).toBeVisible();
  },
};
