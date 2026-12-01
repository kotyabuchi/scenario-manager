import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter, type UrlUpdateEvent } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';

import { SessionsSidePanel } from './SessionsSidePanel';

const panelProps = {
  counts: { all: 6, scheduled: 3, adjusting: 2, recruiting: 1 },
  nextSession: null,
  month: '2026-11',
  today: '2026-11-01',
  markedDates: ['2026-11-08'],
};

describe('SessionsSidePanel', () => {
  it('URLのグループを復元し、すべてを選ぶとgroupをURLから除く', async () => {
    const user = userEvent.setup();
    const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
    render(
      <NuqsTestingAdapter
        hasMemory
        searchParams="?group=adjusting"
        onUrlUpdate={onUrlUpdate}
      >
        <SessionsSidePanel {...panelProps} />
      </NuqsTestingAdapter>,
    );

    const all = screen.getByRole('button', { name: /すべて/ });
    const scheduled = screen.getByRole('button', { name: /参加予定/ });
    const adjusting = screen.getByRole('button', { name: /日程調整/ });
    const recruiting = screen.getByRole('button', { name: /募集中/ });

    expect(all).toHaveTextContent('6');
    expect(scheduled).toHaveTextContent('3');
    expect(adjusting).toHaveTextContent('2');
    expect(recruiting).toHaveTextContent('1');
    expect(adjusting).toHaveAttribute('aria-pressed', 'true');

    await user.click(recruiting);
    await waitFor(() => {
      expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('group')).toBe(
        'recruiting',
      );
    });
    expect(recruiting).toHaveAttribute('aria-pressed', 'true');
    expect(adjusting).toHaveAttribute('aria-pressed', 'false');

    await user.click(all);
    await waitFor(() => {
      expect(onUrlUpdate.mock.lastCall?.[0].searchParams.has('group')).toBe(
        false,
      );
    });
    expect(all).toHaveAttribute('aria-pressed', 'true');
  });

  it('サーバーの今日から次の開催までの日数を出し、卓名から詳細へ移れる', () => {
    const sessionId = '01JDSGRASDHXV365NFJBGZ4CY3';
    const { container } = render(
      <NuqsTestingAdapter hasMemory searchParams="?group=scheduled">
        <SessionsSidePanel
          {...panelProps}
          nextSession={{
            gameSessionId: sessionId,
            sessionName: '夜明けの調査',
            startsAt: '2026-11-07T16:30:00Z',
            today: '2026-11-01',
          }}
        />
      </NuqsTestingAdapter>,
    );

    expect(container).toHaveTextContent(/あと\s*7\s*日/);
    expect(container).toHaveTextContent(/11月8日（日）.*01:30/);
    const nextLink = screen.getByRole('link', { name: '夜明けの調査' });
    const url = new URL(nextLink.getAttribute('href') ?? '', location.origin);
    expect(url.pathname).toBe(`/sessions/${sessionId}`);
    expect(url.searchParams.get('group')).toBe('scheduled');
  });

  it('シートに履歴へのリンクと次の開催予定がない状態を表示する', () => {
    render(
      <NuqsTestingAdapter>
        <SessionsSidePanel {...panelProps} variant="sheet" />
      </NuqsTestingAdapter>,
    );

    expect(
      screen.getByRole('link', { name: '過去のセッション' }),
    ).toHaveAttribute('href', '/sessions/history');
    expect(
      screen.getByText('予定されているセッションはありません'),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: /すべて/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('開催日と月送りを表示し、日付から一覧のカレンダー表示へ移れる', async () => {
    const user = userEvent.setup();
    const onPreviousMonth = vi.fn();
    const onNextMonth = vi.fn();
    render(
      <NuqsTestingAdapter hasMemory searchParams="?group=scheduled">
        <SessionsSidePanel
          {...panelProps}
          onPreviousMonth={onPreviousMonth}
          onNextMonth={onNextMonth}
        />
      </NuqsTestingAdapter>,
    );

    const calendar = within(
      screen.getByRole('region', { name: 'セッションカレンダー' }),
    );
    const dayLink = calendar.getByRole('link', {
      name: '11月8日 セッションあり',
    });
    const url = new URL(dayLink.getAttribute('href') ?? '', location.origin);
    expect(url.pathname).toBe('/sessions');
    expect(url.searchParams.get('view')).toBe('calendar');
    expect(url.searchParams.get('month')).toBe('2026-11');
    expect(url.searchParams.get('day')).toBe('2026-11-08');
    expect(url.searchParams.get('group')).toBe('scheduled');

    await user.click(calendar.getByRole('button', { name: '前の月' }));
    await user.click(calendar.getByRole('button', { name: '次の月' }));
    expect(onPreviousMonth).toHaveBeenCalledOnce();
    expect(onNextMonth).toHaveBeenCalledOnce();
  });
});
