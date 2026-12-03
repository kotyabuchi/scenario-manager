import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  checkRateLimitAction,
  createFeedbackAction,
  updateFeedbackAction,
} from './actions';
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
    // jsdom でも Ark のフォーカストラップが要素をフォーカス可能と判定できるようにする。
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
      new DOMRect(0, 0, 1, 1),
    ] as unknown as DOMRectList);

    vi.mocked(checkRateLimitAction).mockResolvedValue(
      ok({ isLimited: false, remaining: 10 }),
    );
    vi.mocked(createFeedbackAction).mockResolvedValue(
      ok({ feedbackId: 'test-feedback' }),
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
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
  });

  it.each([
    {
      label: '不具合',
      title: '例: 募集一覧でシステムを2つ選ぶと、1件も出なくなる',
      description:
        '例: スマホで募集一覧を開き、システムで「クトゥルフ神話TRPG」と「エモクロアTRPG」を選ぶと、何も出なくなりました。',
    },
    {
      label: '機能要望',
      title: '例: スマホで募集を絞り込みたい',
      description:
        '例: 外出先で、遊べるシステムと曜日に合う募集だけを探したいです。',
    },
    {
      label: '画面・操作性',
      title: '例: 日程を確定するボタンが見つけにくい',
      description:
        '例: 候補を選んだあと、どこを押せば確定できるのか迷いました。',
    },
    {
      label: 'その他',
      title: '例: 友だちに紹介するページがほしい',
      description: '例: 気になったこと・思いついたことを自由に書いてください。',
    },
  ])('$label を選ぶとタイトルと詳細に対応する例文を表示する', async ({
    label,
    title,
    description,
  }) => {
    const user = userEvent.setup();
    const dialog = await renderDialog();

    await user.click(dialog.getByText(label, { exact: true }));

    expect(dialog.getByRole('textbox', { name: /^タイトル/ })).toHaveAttribute(
      'placeholder',
      title,
    );
    expect(dialog.getByRole('textbox', { name: /^詳細/ })).toHaveAttribute(
      'placeholder',
      description,
    );
  });

  it('必須欄が空のときにエラーを表示する', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();

    await user.click(dialog.getByRole('button', { name: '送信する' }));

    expect(await dialog.findByText('タイトルを入力してください')).toBeVisible();
    expect(await dialog.findByText('詳細を入力してください')).toBeVisible();
    expect(dialog.getByRole('textbox', { name: /^タイトル/ })).toBeInvalid();
    expect(dialog.getByRole('textbox', { name: /^詳細/ })).toBeInvalid();
    expect(createFeedbackAction).not.toHaveBeenCalled();
  });

  it('公開の注記を表示し、どの種類にもスクリーンショット添付操作がない', async () => {
    const user = userEvent.setup();
    const dialog = await renderDialog();
    const categories = within(dialog.getByRole('radiogroup', { name: '種類' }));

    expect(
      dialog.getByRole('textbox', { name: /^詳細/ }),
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

  it('送信フォームからみんなのフィードバックを見られる', async () => {
    const dialog = await renderDialog();

    expect(dialog.getByText('似た声がないか覗いてみませんか？')).toBeVisible();
    expect(
      dialog.getByRole('link', { name: 'みんなのフィードバックを見る' }),
    ).toHaveAttribute('href', '/feedback');
    expect(
      dialog.getByText('現在のページURLやブラウザの情報が自動で送信されます'),
    ).toBeVisible();
  });

  it('投稿上限に達したときは案内を表示し、見出しの閉じるボタンにフォーカスする', async () => {
    const rateLimit =
      Promise.withResolvers<Awaited<ReturnType<typeof checkRateLimitAction>>>();
    vi.mocked(checkRateLimitAction).mockReturnValue(rateLimit.promise);
    const dialog = await renderDialog();
    const title = dialog.getByRole('textbox', { name: /^タイトル/ });
    await waitFor(() => expect(title).toHaveFocus());

    rateLimit.resolve(ok({ isLimited: true, remaining: 0 }));

    const status = dialog.getByRole('status');
    await waitFor(() =>
      expect(status).toHaveTextContent(
        '1日のフィードバック投稿上限（10件）に達しました。',
      ),
    );
    expect(status).toHaveTextContent('明日またお試しください。');
    expect(
      within(status).getByRole('link', {
        name: 'みんなのフィードバックを見る',
      }),
    ).toHaveAttribute('href', '/feedback');
    const close = dialog.getByRole('button', { name: '閉じる' });
    expect(dialog.getAllByRole('button')).toEqual([close]);
    await waitFor(() => expect(close).toHaveFocus());
  });

  it('編集フォームでは投稿用の案内と注記を表示せず、更新後は閉じるボタンにフォーカスする', async () => {
    vi.mocked(updateFeedbackAction).mockResolvedValue(ok(undefined));
    const user = userEvent.setup();
    const editTarget = {
      feedbackId: 'test-feedback',
      category: FeedbackCategories.BUG.value,
      title: '検索条件を変更すると表示が崩れる',
      description: '検索条件を選び直すと一覧の表示が崩れます。',
    };
    const onOpenChange = vi.fn();
    render(
      <FeedbackModal
        open
        onOpenChange={onOpenChange}
        editTarget={editTarget}
      />,
    );
    const dialog = within(
      await screen.findByRole('dialog', { name: 'フィードバックを編集' }),
    );
    expect(dialog.getByRole('textbox', { name: /^タイトル/ })).toHaveValue(
      editTarget.title,
    );
    expect(dialog.getByRole('textbox', { name: /^詳細/ })).toHaveValue(
      editTarget.description,
    );
    expect(dialog.queryByText(/似た声|公開され|自動で送信されます/)).toBeNull();
    expect(dialog.queryByRole('link')).toBeNull();
    expect(checkRateLimitAction).not.toHaveBeenCalled();

    await user.click(dialog.getByRole('button', { name: '更新する' }));

    await waitFor(() =>
      expect(dialog.getByRole('status')).toHaveTextContent(
        'フィードバックを更新しました。',
      ),
    );
    await waitFor(() =>
      expect(dialog.getByRole('button', { name: '閉じる' })).toHaveFocus(),
    );
    expect(onOpenChange).not.toHaveBeenCalled();
    await waitFor(
      () => expect(onOpenChange).toHaveBeenCalledWith({ open: false }),
      { timeout: 3000 },
    );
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
      dialog.getByRole('textbox', { name: /^詳細/ }),
      '検索条件を変えると表示が崩れます。',
    );
    await user.click(dialog.getByRole('button', { name: '送信する' }));

    const completion = dialog.getByRole('status');
    await waitFor(() =>
      expect(completion).toHaveTextContent(
        'ご意見・ご要望をお送りいただきありがとうございます。',
      ),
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
    const description = dialog.getByRole('textbox', { name: /^詳細/ });

    await user.type(title, '検索条件を保存したい');
    await user.type(description, '同じ条件をもう一度使いたいです。');
    await user.click(dialog.getByRole('button', { name: '送信する' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'もう一度お試しください',
    );
    expect(title).toHaveValue('検索条件を保存したい');
    expect(description).toHaveValue('同じ条件をもう一度使いたいです。');

    await user.click(dialog.getByRole('button', { name: '送信する' }));
    expect(
      await dialog.findByText(
        'ご意見・ご要望をお送りいただきありがとうございます。',
      ),
    ).toBeVisible();
    expect(createFeedbackAction).toHaveBeenCalledTimes(2);
  });
});
