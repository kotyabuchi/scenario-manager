import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { checkRateLimitAction, createFeedbackAction } from './actions';
import { FeedbackModal } from './FeedbackModal';

import { FeedbackCategories } from '@/db/enum';
import { err, ok } from '@/types/result';

vi.mock('./actions', () => ({
  checkRateLimitAction: vi.fn(),
  createFeedbackAction: vi.fn(),
  updateFeedbackAction: vi.fn(),
}));

const renderDialog = async (onSuccess = vi.fn()) => {
  render(<FeedbackModal open onOpenChange={vi.fn()} onSuccess={onSuccess} />);
  return within(
    await screen.findByRole('dialog', { name: 'フィードバックを送る' }),
  );
};

describe('FeedbackModal', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(checkRateLimitAction).mockResolvedValue(
      ok({ isLimited: false, remaining: 10 }),
    );
    vi.mocked(createFeedbackAction).mockResolvedValue(
      ok({ feedbackId: 'test-feedback' }),
    );
  });

  it('4つの種類を表示し、クリックと矢印キーで単一選択できる', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();
    const categories = within(dialog.getByRole('radiogroup', { name: '種類' }));

    expect(categories.getAllByRole('radio')).toHaveLength(4);
    expect(categories.getByRole('radio', { name: '機能要望' })).toBeChecked();

    await user.click(categories.getByText('その他', { exact: true }));
    expect(categories.getByRole('radio', { name: 'その他' })).toBeChecked();

    await user.keyboard('{ArrowLeft}');
    const uiCategory = categories.getByRole('radio', { name: '画面・操作性' });
    expect(uiCategory).toBeChecked();
    expect(uiCategory).toHaveFocus();
    expect(categories.getByRole('radio', { name: 'その他' })).not.toBeChecked();
    expect(dialog.getByRole('textbox', { name: /^タイトル/ })).toHaveAttribute(
      'placeholder',
      'どこが使いづらいと感じましたか？',
    );
  });

  it('必須欄が空のときにエラーを表示する', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();

    await user.click(dialog.getByRole('button', { name: '送信する' }));

    expect(await dialog.findByText('タイトルを入力してください')).toBeVisible();
    expect(await dialog.findByText('内容を入力してください')).toBeVisible();
    expect(dialog.getByRole('textbox', { name: /^タイトル/ })).toBeInvalid();
    expect(dialog.getByRole('textbox', { name: /^詳しく/ })).toBeInvalid();
    expect(createFeedbackAction).not.toHaveBeenCalled();
  });

  it('公開の注記を表示し、どの種類にもスクリーンショット添付操作がない', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();
    const categories = within(dialog.getByRole('radiogroup', { name: '種類' }));

    expect(
      dialog.getByRole('textbox', { name: /^詳しく/ }),
    ).toHaveAccessibleDescription(
      '送ると「みんなのフィードバック」に公開され、ほかの人も投票やコメントができます',
    );

    for (const { label } of Object.values(FeedbackCategories)) {
      await user.click(categories.getByText(label, { exact: true }));
      expect(
        dialog.queryByRole('button', { name: /スクリーンショット/ }),
      ).not.toBeInTheDocument();
    }
  });

  it('選んだ種類で送信し、完了メッセージを表示して送信後の処理を呼ぶ', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    const dialog = await renderDialog(onSuccess);

    await user.click(dialog.getByText('不具合', { exact: true }));
    await user.type(
      dialog.getByRole('textbox', { name: /^タイトル/ }),
      '一覧で表示が崩れる',
    );
    await user.type(
      dialog.getByRole('textbox', { name: /^詳しく/ }),
      '検索条件を変えると表示が崩れます。',
    );
    await user.click(dialog.getByRole('button', { name: '送信する' }));

    const completion = await dialog.findByRole('status');
    expect(completion).toHaveTextContent(
      'ご意見・ご要望をお送りいただきありがとうございます。',
    );
    expect(completion).toHaveTextContent(
      '対応の状況は、投稿の詳細ページで確認できます。',
    );
    expect(completion).not.toHaveTextContent('通知');
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(createFeedbackAction).toHaveBeenCalledWith(
      expect.objectContaining({
        category: FeedbackCategories.BUG.value,
        title: '一覧で表示が崩れる',
        description: '検索条件を変えると表示が崩れます。',
      }),
    );
  });

  it('送信失敗時に入力を保持して再送信できる', async () => {
    vi.mocked(createFeedbackAction).mockResolvedValueOnce(
      err(new Error('もう一度お試しください')),
    );
    const user = userEvent.setup();
    const dialog = await renderDialog();
    const title = dialog.getByRole('textbox', { name: /^タイトル/ });
    const description = dialog.getByRole('textbox', { name: /^詳しく/ });

    await user.type(title, '検索条件を保存したい');
    await user.type(description, '同じ条件をもう一度使いたいです。');
    await user.click(dialog.getByRole('button', { name: '送信する' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'もう一度お試しください',
    );
    expect(title).toHaveValue('検索条件を保存したい');
    expect(description).toHaveValue('同じ条件をもう一度使いたいです。');

    await user.click(dialog.getByRole('button', { name: '送信する' }));
    expect(await dialog.findByRole('status')).toBeVisible();
    expect(createFeedbackAction).toHaveBeenCalledTimes(2);
  });
});
