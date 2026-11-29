import { composeStories } from '@storybook/react';
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as stories from './AvailabilityWorkspaces.stories';

const { Submit, Confirm } = composeStories(stories);

describe('SubmitAvailabilityWorkspace', () => {
  it('カレンダーとパネルが表示される', () => {
    render(<Submit />);

    expect(screen.getByText('スケジュールカレンダー')).toBeInTheDocument();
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

  it('保存ボタンが表示される', () => {
    render(<Submit />);

    expect(
      screen.getAllByRole('button', { name: /提出を保存/ }).length,
    ).toBeGreaterThan(0);
  });
});

describe('ConfirmAvailabilityWorkspace', () => {
  it('カレンダーとパネルが表示される', () => {
    render(<Confirm />);

    expect(screen.getByText('日程確定カレンダー')).toBeInTheDocument();
    expect(screen.getByText('確定候補')).toBeInTheDocument();
  });

  it('おすすめ候補が表示される', () => {
    render(<Confirm />);

    expect(screen.getAllByText('おすすめ候補').length).toBeGreaterThan(0);
    expect(
      screen.getAllByText('全ユーザー参加できる候補').length,
    ).toBeGreaterThan(0);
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

  it('確定ボタンが表示される', () => {
    render(<Confirm />);

    expect(
      screen.getByRole('button', { name: /日程を確定/ }),
    ).toBeInTheDocument();
  });

  it('見学者注記が表示される', () => {
    render(<Confirm />);

    expect(
      screen.getAllByText('ここから下は見学者が参加できない候補です').length,
    ).toBeGreaterThan(0);
  });
});
