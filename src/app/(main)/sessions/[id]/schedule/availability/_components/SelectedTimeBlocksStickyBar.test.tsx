import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SelectedTimeBlocksStickyBar } from './SelectedTimeBlocksStickyBar';

describe('SelectedTimeBlocksStickyBar', () => {
  const args = {
    timeBlocks: [],
    minPlaytimeMinutes: null,
    primaryActionLabel: '提出を保存',
  };

  it('キャンセル先がある場合は指定されたリンクを表示する', () => {
    render(<SelectedTimeBlocksStickyBar {...args} cancelHref="/sessions" />);

    expect(screen.getByRole('link', { name: 'キャンセル' })).toHaveAttribute(
      'href',
      '/sessions',
    );
  });

  it('キャンセル先を省略でき、保存状態の変更をライブリージョンで通知する', () => {
    const { rerender } = render(<SelectedTimeBlocksStickyBar {...args} />);

    expect(
      screen.queryByRole('link', { name: 'キャンセル' }),
    ).not.toBeInTheDocument();

    rerender(
      <SelectedTimeBlocksStickyBar
        {...args}
        statusText="スケジュールを保存しました。"
      />,
    );

    expect(screen.getByText('スケジュールを保存しました。')).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('成功用のライブリージョンを残し、失敗を別の警告として通知する', () => {
    const { rerender } = render(<SelectedTimeBlocksStickyBar {...args} />);
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-live', 'polite');
    expect(status).toBeEmptyDOMElement();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    rerender(
      <SelectedTimeBlocksStickyBar
        {...args}
        errorText="スケジュールを保存できませんでした。再度お試しください。"
      />,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      'スケジュールを保存できませんでした。再度お試しください。',
    );
    expect(alert.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toBeEmptyDOMElement();
  });
});
