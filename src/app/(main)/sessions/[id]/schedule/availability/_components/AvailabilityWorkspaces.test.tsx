import { composeStories } from '@storybook/react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as stories from './AvailabilityWorkspaces.stories';

import { err, ok } from '@/types/result';

const { Submit, Confirm } = composeStories(stories);

describe('SubmitAvailabilityWorkspace', () => {
  it('カレンダーとパネルが表示される', () => {
    render(<Submit />);

    expect(screen.getByText('スケジュールカレンダー')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'スケジュールを追加', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText('自分のスケジュール')).toBeInTheDocument();
  });

  it('サイドバーに他ユーザーのスケジュールが表示される', () => {
    render(<Submit />);

    // デスクトップ + モバイル両方に描画されるため複数存在する
    expect(screen.getAllByText('他の人のスケジュール').length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText('GM 佐藤').length).toBeGreaterThan(0);
  });

  it('カレンダーのセルに自分の時間帯と他の人の人数を表示する', () => {
    render(<Submit />);

    const day = screen.getByRole('button', {
      name: '3月1日 あなたのスケジュール1件 12:00–15:00 他3人が参加可能',
    });
    expect(day).toHaveAttribute('data-level', '0');
    expect(day).toHaveTextContent('12:00–15:00');
    expect(day).toHaveTextContent('他3人が参加可能');
  });

  it('提出画面の凡例に自分・他1人・他2人以上の3段階を表示する', () => {
    render(<Submit />);

    const legend = screen.getByRole('list', {
      name: 'スケジュールの凡例',
    });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(['自分の参加可能時間', '他1人が参加可能', '他2人以上が参加可能']);
  });

  it('スケジュールのサマリーが表示される', () => {
    render(<Submit />);

    expect(screen.getByText('1件')).toBeInTheDocument();
  });

  it('自分のスケジュールに日本語の曜日と括弧付きの所要時間を表示する', () => {
    render(<Submit />);

    expect(
      screen.getAllByText(/3\/1 \([日月火水木金土]\)/).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText(/（(?:日跨ぎ \/ )?3時間）/)).toBeInTheDocument();
  });

  it('保存ボタンはバーに1つだけあり、スケジュールを追加すると保存できる', async () => {
    const user = userEvent.setup();
    const onSaveTimeBlocks = vi.fn(() => ({
      success: true as const,
      data: [],
    }));
    render(<Submit onSaveTimeBlocks={onSaveTimeBlocks} />);

    const bar = within(screen.getByRole('region', { name: '選択内容と操作' }));
    const save = screen.getByRole('button', { name: '提出を保存' });
    expect(bar.getByRole('button', { name: '提出を保存' })).toBe(save);
    expect(save).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /PL 田中/ }));
    expect(bar.getByText('未保存の変更があります')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    await user.click(save);

    expect(onSaveTimeBlocks).toHaveBeenCalledExactlyOnceWith([
      { startAt: expect.any(String), endAt: expect.any(String) },
      { startAt: expect.any(String), endAt: expect.any(String) },
    ]);
    expect(await bar.findByText('スケジュールを保存しました。')).toBeVisible();
    expect(bar.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('提出に失敗したらバーに警告を表示し、同じ内容で再試行できる', async () => {
    const user = userEvent.setup();
    const onSaveTimeBlocks = vi
      .fn()
      .mockReturnValueOnce(err(new Error('時間帯を確認してください。')))
      .mockReturnValueOnce(ok([]));
    render(<Submit onSaveTimeBlocks={onSaveTimeBlocks} />);

    const bar = within(screen.getByRole('region', { name: '選択内容と操作' }));
    await user.click(screen.getByRole('button', { name: /PL 田中/ }));
    await user.click(bar.getByRole('button', { name: '提出を保存' }));

    expect(await bar.findByRole('alert')).toHaveTextContent(
      'スケジュールを保存できませんでした。時間帯を確認してください。',
    );
    expect(bar.getByRole('status')).toBeEmptyDOMElement();

    await user.click(await bar.findByRole('button', { name: '提出を保存' }));
    expect(await bar.findByText('スケジュールを保存しました。')).toBeVisible();
    expect(bar.queryByRole('alert')).not.toBeInTheDocument();
    expect(onSaveTimeBlocks).toHaveBeenCalledTimes(2);
    expect(onSaveTimeBlocks.mock.calls[1]).toEqual(
      onSaveTimeBlocks.mock.calls[0],
    );
  });
});

describe('ConfirmAvailabilityWorkspace', () => {
  it('カレンダーとパネルが表示される', () => {
    render(<Confirm />);

    expect(screen.getByText('日程確定カレンダー')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '日程を追加', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText('確定候補')).toBeInTheDocument();
  });

  it('おすすめ候補が表示される', () => {
    render(<Confirm />);

    const sidebar = within(
      screen.getByRole('complementary', { name: 'おすすめ候補' }),
    );
    expect(screen.getAllByText('おすすめ候補').length).toBeGreaterThan(0);
    expect(
      sidebar.getByRole('heading', {
        name: '全ユーザー参加できる候補',
        level: 2,
      }),
    ).toBeInTheDocument();
  });

  it('必須参加者のカレンダーに人数と濃さの凡例を表示する', () => {
    render(<Confirm />);

    const day = screen.getByRole('button', {
      name: '3月1日 半数以上 必須参加者3/4人が参加可能 選択中の日程 12:00–15:00',
    });
    expect(day).toHaveAttribute('data-level', '2');
    expect(day).toHaveTextContent('3/4');

    const legend = screen.getByRole('list', {
      name: '参加できる必須参加者の凡例',
    });
    expect(legend).toHaveTextContent('1人以上');
    expect(legend).toHaveTextContent('半数以上');
    expect(legend).toHaveTextContent('全員');
  });

  it('確定日程のサマリーが表示される', () => {
    render(<Confirm />);

    expect(screen.getByText('1件')).toBeInTheDocument();
  });

  it('バーの確定ボタンで選択中の日程を確定できる', async () => {
    const user = userEvent.setup();
    const onConfirmTimeBlocks = vi.fn(() => ({
      success: true as const,
      data: [],
    }));
    render(<Confirm onConfirmTimeBlocks={onConfirmTimeBlocks} />);

    const bar = within(screen.getByRole('region', { name: '選択内容と操作' }));
    const confirm = screen.getByRole('button', { name: '日程を確定' });
    expect(bar.getByRole('button', { name: '日程を確定' })).toBe(confirm);
    await user.click(confirm);

    expect(onConfirmTimeBlocks).toHaveBeenCalledExactlyOnceWith([
      { startAt: expect.any(String), endAt: expect.any(String) },
    ]);
    expect(await bar.findByText('確定日程を保存しました。')).toBeVisible();
    expect(bar.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('確定に失敗した場合は成功用の領域と別に警告を表示する', async () => {
    const user = userEvent.setup();
    const onConfirmTimeBlocks = vi
      .fn()
      .mockRejectedValueOnce(new Error('通信に失敗'));
    render(<Confirm onConfirmTimeBlocks={onConfirmTimeBlocks} />);

    const bar = within(screen.getByRole('region', { name: '選択内容と操作' }));
    await user.click(bar.getByRole('button', { name: '日程を確定' }));

    expect(await bar.findByRole('alert')).toHaveTextContent(
      '日程を確定できませんでした。再度お試しください。',
    );
    expect(bar.getByRole('status')).toBeEmptyDOMElement();
  });

  it('見学者注記が表示される', () => {
    render(<Confirm />);

    expect(
      screen.getAllByText('ここから下は見学者が参加できない候補です').length,
    ).toBeGreaterThan(0);
  });
});
