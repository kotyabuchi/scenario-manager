import { useState } from 'react';
import { expect, fn, mocked, within } from 'storybook/test';

import { createFeedbackAction } from './actions';
import { FeedbackModal } from './FeedbackModal';

import { Button } from '@/components/elements/button/button';
import { FeedbackCategories } from '@/db/enum';
import { err, ok } from '@/types/result';

import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Blocks/FeedbackModal',
  component: FeedbackModal,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  args: {
    open: true,
    onOpenChange: fn(),
  },
} satisfies Meta<typeof FeedbackModal>;

export default meta;

type Story = StoryObj<typeof meta>;
type Play = NonNullable<Story['play']>;

const getDialog = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body).findByRole('dialog', {
    name: 'フィードバックを送る',
  });

const submitFeedback: Play = async ({ canvasElement, userEvent }) => {
  const dialog = within(await getDialog(canvasElement));
  await userEvent.type(
    dialog.getByRole('textbox', { name: /^タイトル/ }),
    '検索条件を保存したい',
  );
  await userEvent.type(
    dialog.getByRole('textbox', { name: /^詳しく/ }),
    'よく使う検索条件を保存して次の検索でも使いたいです。',
  );
  await userEvent.click(dialog.getByRole('button', { name: '送信する' }));
};

export const Create: Story = {
  name: '既定',
};

export const CategorySelected: Story = {
  name: '種類選択済み',
  play: async ({ canvasElement, userEvent }) => {
    const dialog = within(await getDialog(canvasElement));
    await userEvent.click(dialog.getByText('画面・操作性', { exact: true }));
    await expect(
      dialog.getByRole('radio', { name: '画面・操作性' }),
    ).toBeChecked();
  },
};

export const ValidationError: Story = {
  name: '入力エラー',
  play: async ({ canvasElement, userEvent }) => {
    const dialog = within(await getDialog(canvasElement));
    await userEvent.click(dialog.getByRole('button', { name: '送信する' }));
    await dialog.findByText('タイトルを入力してください');
    await dialog.findByText('内容を入力してください');
  },
};

export const Submitting: Story = {
  name: '送信中',
  beforeEach: () => {
    const submission =
      Promise.withResolvers<Awaited<ReturnType<typeof createFeedbackAction>>>();
    mocked(createFeedbackAction).mockImplementationOnce(
      () => submission.promise,
    );
    return () => submission.resolve(ok({ feedbackId: 'storybook-feedback' }));
  },
  play: async (context) => {
    await submitFeedback(context);
    const dialog = within(await getDialog(context.canvasElement));
    await expect(
      await dialog.findByRole('button', { name: '送信中...' }),
    ).toBeDisabled();
  },
};

export const SubmitError: Story = {
  name: '送信失敗',
  beforeEach: () => {
    mocked(createFeedbackAction).mockResolvedValueOnce(
      err(new Error('送信に失敗しました。もう一度お試しください。')),
    );
  },
  play: async (context) => {
    await submitFeedback(context);
    const dialog = within(await getDialog(context.canvasElement));
    await expect(await dialog.findByRole('alert')).toHaveTextContent(
      '送信に失敗しました。もう一度お試しください。',
    );
  },
};

export const Complete: Story = {
  name: '完了',
  play: async (context) => {
    await submitFeedback(context);
    const dialog = within(await getDialog(context.canvasElement));
    await dialog.findByText(
      'ご意見・ご要望をお送りいただきありがとうございます。',
      {},
      { timeout: 3000 },
    );
  },
};

export const Mobile: Story = {
  name: 'スマホ',
  globals: {
    viewport: { value: 'smartphone390', isRotated: false },
  },
};

export const Interactive: Story = {
  render: (args) => {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Button onClick={() => setOpen(true)}>フィードバックを開く</Button>
        <FeedbackModal
          {...args}
          open={open}
          onOpenChange={({ open: nextOpen }) => setOpen(nextOpen)}
        />
      </>
    );
  },
};

export const Edit: Story = {
  args: {
    editTarget: {
      feedbackId: 'sample-feedback',
      category: FeedbackCategories.BUG.value,
      title: '検索条件を変更すると表示が崩れる',
      description: 'シナリオ一覧で検索条件を変更した直後に表示が崩れます。',
    },
  },
};
