import { composeStories } from '@storybook/react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import * as stories from './AvailabilityWorkspaces.stories';

const { Confirm } = composeStories(stories);

describe('ConfirmAvailabilityWorkspace', () => {
  it('カレンダーとパネルが表示される', () => {
    render(<Confirm />);

    expect(screen.getByText('日程確定カレンダー')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '日程を追加', level: 2 }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: '確定候補', level: 2 }),
    ).toBeInTheDocument();
  });

  it('最後の確定候補を削除すると見出しにフォーカスを移す', async () => {
    const user = userEvent.setup();
    render(<Confirm />);

    await user.click(screen.getByRole('button', { name: '削除' }));
    expect(
      screen.getByRole('heading', { name: '確定候補', level: 2 }),
    ).toHaveFocus();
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
