// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CalendarView } from '../CalendarView/CalendarView';

import {
  createQueryTestWrapper,
  createTestQueryClient,
} from '@/__tests__/helpers/queryClient';
import { TwoPaneStateContext } from '@/components/blocks/TwoPaneLayout';

import type { CalendarData, CalendarSession } from '../../interface';

const calendarResponse = (
  name: string,
  date: CalendarSession['scheduleDate'],
  scheduleTimeBlocks: CalendarSession['scheduleTimeBlocks'] = [],
) =>
  Response.json({
    sessions: [
      {
        gameSessionId: 'id',
        sessionName: name,
        sessionPhase: 'RECRUITING',
        schedulePhase: 'CONFIRMED',
        scheduleDate: date,
        scenario: null,
        scheduleTimeBlocks,
        myRole: 'PLAYER',
        isOrganizer: false,
        isHost: false,
      },
    ],
  } satisfies CalendarData);
afterEach(() => {
  cleanup();
});
describe('月表示の取得', () => {
  it('月曜始まりの曜日見出しと日付を表示する', () => {
    render(<CalendarView sessions={[]} />, {
      wrapper: createQueryTestWrapper({
        queryClient: createTestQueryClient(),
        searchParams: '?month=2026-11',
      }),
    });

    const weekdays = screen.getAllByText(/^[月火水木金土日]$/);
    expect(weekdays.map((weekday) => weekday.textContent)).toEqual([
      '月',
      '火',
      '水',
      '木',
      '金',
      '土',
      '日',
    ]);

    const days = screen.getAllByRole('button', { name: /^\d+$/ });
    expect(days).toHaveLength(42);
    expect(days.slice(0, 7).map((day) => day.textContent)).toEqual([
      '26',
      '27',
      '28',
      '29',
      '30',
      '31',
      '1',
    ]);
  });

  it('詳細ルートで一覧が非表示の間は取得せず、一覧が見えると月の予定を取得する', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(calendarResponse('月末予定', '2026-11-30'));
    const view = (isListVisible: boolean) => (
      <TwoPaneStateContext.Provider
        value={{ isDetailOpen: true, isListVisible, openedInApp: false }}
      >
        <CalendarView sessions={[]} remote fetcher={fetcher} />
      </TwoPaneStateContext.Provider>
    );

    const { rerender } = render(view(false), {
      wrapper: createQueryTestWrapper({
        queryClient: createTestQueryClient(),
        searchParams: '?month=2026-11',
      }),
    });
    expect(fetcher).not.toHaveBeenCalled();

    rerender(view(true));
    expect(await screen.findByText('月末予定')).toBeTruthy();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('選択した日とカレンダーの条件を詳細リンクに載せる', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      calendarResponse('月末予定', null, [
        {
          startAt: '2026-11-30T14:00:00Z',
          endAt: '2026-11-30T17:00:00Z',
        },
      ]),
    );
    render(<CalendarView sessions={[]} remote fetcher={fetcher} />, {
      wrapper: createQueryTestWrapper({
        queryClient: createTestQueryClient(),
        searchParams: '?upcomingSort=created_desc&view=calendar&month=2026-11',
      }),
    });
    fireEvent.click(
      await screen.findByRole('button', { name: /30.*月末予定/ }),
    );

    const link = screen.getByRole('link', { name: '月末予定' });
    expect(link.getAttribute('href')).toBe(
      '/sessions/id?upcomingSort=created_desc&view=calendar&month=2026-11&day=2026-11-30',
    );
  });

  it('月変更とアカウント変更の間、旧結果を表示せず失敗後に再取得する', async () => {
    const month = Promise.withResolvers<Response>();
    const account = Promise.withResolvers<Response>();
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(calendarResponse('旧予定', '2026-11-30'))
      .mockReturnValueOnce(month.promise)
      .mockResolvedValueOnce(calendarResponse('再取得', '2026-12-03'))
      .mockReturnValueOnce(account.promise);
    const view = render(
      <CalendarView sessions={[]} remote viewerId="one" fetcher={fetcher} />,
      {
        wrapper: createQueryTestWrapper({
          queryClient: createTestQueryClient(),
          searchParams: '?month=2026-11',
        }),
      },
    );
    expect(await screen.findByText('旧予定')).toBeTruthy();
    const calendar = screen.getByRole('region', { name: 'カレンダー' });
    expect(calendar).not.toHaveAttribute('aria-busy');
    fireEvent.click(screen.getByRole('button', { name: '次月' }));
    await waitFor(() => expect(screen.queryByText('旧予定')).toBeNull());
    await waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
    expect(calendar).toHaveAttribute('aria-busy', 'true');
    month.reject(new Error('offline'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '再試行' }));
    expect(await screen.findByText('再取得')).toBeTruthy();
    expect(calendar).not.toHaveAttribute('aria-busy');
    view.rerender(
      <CalendarView sessions={[]} remote viewerId="two" fetcher={fetcher} />,
    );
    expect(screen.queryByText('旧予定')).toBeNull();
    expect(screen.queryByText('再取得')).toBeNull();
    account.resolve(calendarResponse('新予定', '2026-12-03'));
    expect(await screen.findByText('新予定')).toBeTruthy();
  });
});

it('中断を無視する古い応答が新しい閲覧者の予定を上書きしない', async () => {
  const oldRequest = Promise.withResolvers<Response>();
  const fetcher = vi
    .fn<typeof fetch>()
    .mockReturnValueOnce(oldRequest.promise)
    .mockResolvedValueOnce(calendarResponse('新予定', '2026-11-03'));
  const view = render(
    <CalendarView sessions={[]} remote viewerId="one" fetcher={fetcher} />,
    {
      wrapper: createQueryTestWrapper({
        queryClient: createTestQueryClient(),
        searchParams: '?month=2026-11',
      }),
    },
  );
  view.rerender(
    <CalendarView sessions={[]} remote viewerId="two" fetcher={fetcher} />,
  );
  expect(fetcher.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
  expect(await screen.findByText('新予定')).toBeTruthy();
  await act(async () =>
    oldRequest.resolve(calendarResponse('旧予定', '2026-11-02')),
  );
  expect(screen.queryByText('旧予定')).toBeNull();
  expect(screen.getByText('新予定')).toBeTruthy();
});
