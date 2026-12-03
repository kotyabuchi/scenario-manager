import { composeStories } from '@storybook/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { isNil } from 'ramda';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { registerUser } from './actions';
import * as stories from './SignupModal.stories';

vi.mock('./actions', () => ({ registerUser: vi.fn() }));

const {
  Closed,
  Completion,
  Step1Available,
  Step1Checking,
  Step1Default,
  Step1Taken,
  Step1WithErrors,
  Step2Default,
  Step2Filled,
} = composeStories(stories);

describe('SignupModal', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
      new DOMRect(0, 0, 1, 1),
    ] as unknown as DOMRectList);
    vi.mocked(registerUser).mockReset();
    vi.mocked(registerUser).mockResolvedValue({
      success: true,
      userId: 'user-123',
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('基本情報に Discord のユーザーID・表示名・アバターを表示する', () => {
    render(<Step1Default />);

    expect(
      screen.getByRole('dialog', { name: 'プロフィール設定' }),
    ).toBeVisible();
    expect(screen.getByLabelText(/ユーザーID/)).toHaveValue('taro_trpg');
    expect(screen.getByLabelText(/表示名/)).toHaveValue('太郎');
    expect(screen.getByRole('img', { name: 'アバター' })).toBeVisible();
    expect(
      screen.getByText('英数字とアンダースコア（3〜20文字）'),
    ).toBeVisible();
  });

  it('「次へ」と「戻る」で現在の手順と入力欄のフォーカスが移る', async () => {
    const user = userEvent.setup();
    render(<Step1Default />);

    const steps = within(screen.getByRole('list', { name: '手順' }));
    const [basicStep, detailsStep] = steps.getAllByRole('listitem');
    expect(basicStep).toHaveTextContent('基本情報');
    expect(basicStep).toHaveAttribute('aria-current', 'step');
    expect(detailsStep).not.toHaveAttribute('aria-current');

    await user.click(screen.getByRole('button', { name: '次へ' }));

    const bio = await screen.findByRole('textbox', { name: /自己紹介/ });
    expect(basicStep).not.toHaveAttribute('aria-current');
    expect(basicStep).toHaveTextContent('基本情報（済み）');
    expect(detailsStep).toHaveTextContent('追加情報');
    expect(detailsStep).toHaveAttribute('aria-current', 'step');
    expect(bio).toHaveFocus();

    await user.click(screen.getByRole('button', { name: '戻る' }));

    expect(basicStep).toHaveAttribute('aria-current', 'step');
    expect(detailsStep).not.toHaveAttribute('aria-current');
    expect(screen.getByLabelText(/ユーザーID/)).toHaveFocus();
    expect(screen.getByLabelText(/表示名/)).toHaveValue('太郎');
  });

  it('基本情報が空の場合は入力エラーを表示して手順を進めない', async () => {
    const user = userEvent.setup();
    render(<Step1WithErrors />);

    expect(screen.getByLabelText(/ユーザーID/)).toHaveAttribute(
      'placeholder',
      '例: taro_trpg',
    );
    expect(screen.getByLabelText(/表示名/)).toHaveAttribute(
      'placeholder',
      '例: 太郎',
    );
    await user.click(screen.getByRole('button', { name: '次へ' }));

    expect(
      await screen.findByText('ユーザーIDを入力してください'),
    ).toBeVisible();
    expect(await screen.findByText('表示名を入力してください')).toBeVisible();
    expect(screen.queryByLabelText(/自己紹介/)).not.toBeInTheDocument();
  });

  it.each([
    [Step1Checking, '確認中...'],
    [Step1Available, '使用可能'],
    [Step1Taken, 'このユーザーIDは既に使用されています'],
  ] as const)('ユーザーIDの確認結果を通知する（%#）', (Story, message) => {
    render(<Story />);

    expect(screen.getByRole('status')).toHaveTextContent(message);
  });

  it('追加情報に自己紹介と好きなシナリオだけを表示する', () => {
    render(<Step2Default />);

    const bio = screen.getByLabelText('自己紹介（500文字以内）');
    expect(bio).toHaveAttribute(
      'placeholder',
      '例: TRPGが大好きです。CoC7版をメインに遊んでいます。',
    );
    expect(bio).toHaveAccessibleDescription('0 / 500文字');
    const scenarios = screen.getByLabelText('好きなシナリオ（500文字以内）');
    expect(scenarios).toHaveAttribute('placeholder', '例: 狂気山脈、悪霊の家');
    expect(scenarios).toHaveAccessibleDescription('0 / 500文字');
    expect(screen.queryByText('好きなシステム')).not.toBeInTheDocument();
  });

  it('自己紹介を編集すると文字数を更新する', async () => {
    const user = userEvent.setup();
    render(<Step2Filled />);

    const bio = screen.getByLabelText(/自己紹介/);
    expect(bio).toHaveValue('TRPGが大好きです。CoC7版をメインに遊んでいます。');
    expect(bio).toHaveAccessibleDescription('28 / 500文字');

    await user.clear(bio);
    await user.type(bio, 'はじめまして');

    expect(bio).toHaveAccessibleDescription('6 / 500文字');
  });

  it('「スキップ」で基本情報だけを登録し、「はじめる」へフォーカスを移す', async () => {
    const user = userEvent.setup();
    render(<Step2Filled />);

    await user.click(screen.getByRole('button', { name: 'スキップ' }));

    const start = await screen.findByRole('button', { name: 'はじめる' });
    expect(registerUser).toHaveBeenCalledWith({
      userName: 'taro_trpg',
      nickname: '太郎',
    });
    expect(screen.getByRole('status')).toHaveTextContent(
      '登録が完了しました！',
    );
    await waitFor(() => expect(start).toHaveFocus());
  });

  it('登録中は送信ボタンが無効になり、追加情報も登録する', async () => {
    const user = userEvent.setup();
    const submission =
      Promise.withResolvers<Awaited<ReturnType<typeof registerUser>>>();
    vi.mocked(registerUser).mockReturnValueOnce(submission.promise);
    render(<Step2Filled />);

    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(screen.getByRole('button', { name: /登録中/ })).toBeDisabled();
    expect(registerUser).toHaveBeenCalledWith({
      userName: 'taro_trpg',
      nickname: '太郎',
      bio: 'TRPGが大好きです。CoC7版をメインに遊んでいます。',
      favoriteScenarios: '狂気山脈、悪霊の家',
    });
    submission.resolve({ success: true, userId: 'user-123' });
    await screen.findByRole('button', { name: 'はじめる' });
  });

  it('登録の失敗を共通のアラートに表示して入力を保持する', async () => {
    const user = userEvent.setup();
    vi.mocked(registerUser).mockResolvedValueOnce({
      success: false,
      error: 'このユーザーIDは既に使用されています',
    });
    render(<Step2Filled />);

    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'このユーザーIDは既に使用されています',
    );
    expect(screen.getByLabelText(/好きなシナリオ/)).toHaveValue(
      '狂気山脈、悪霊の家',
    );
    expect(screen.getByRole('button', { name: '登録する' })).toBeEnabled();
  });

  it('完了画面を直接開くと「はじめる」にフォーカスがある', async () => {
    const onComplete = vi.fn();
    const user = userEvent.setup();
    render(<Completion onComplete={onComplete} />);

    const start = screen.getByRole('button', { name: 'はじめる' });
    await waitFor(() => expect(start).toHaveFocus());
    await user.click(start);

    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('isOpen が false の場合は表示しない', () => {
    render(<Closed />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('閉じるボタンがなく、Escape や幕のクリックでも閉じない', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(<Step1Default />);

    const dialog = screen.getByRole('dialog', { name: 'プロフィール設定' });
    expect(within(dialog).queryByRole('button', { name: '閉じる' })).toBeNull();
    await waitFor(() =>
      expect(screen.getByLabelText(/ユーザーID/)).toHaveFocus(),
    );

    await user.keyboard('{Escape}');
    expect(dialog).toBeVisible();

    const backdrop = document.querySelector(
      '[data-scope="dialog"][data-part="backdrop"]',
    );
    if (isNil(backdrop)) throw new Error('ダイアログの幕が見つかりません');
    await user.pointer({ keys: '[MouseLeft]', target: backdrop });

    expect(dialog).toBeVisible();
  });
});
