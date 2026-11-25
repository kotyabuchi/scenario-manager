// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CalendarView } from '../CalendarView/CalendarView';

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}));
const calendarResponse = (name: string, date: string) =>
  new Response(
    JSON.stringify({
      sessions: [
        {
          gameSessionId: 'id',
          sessionName: name,
          sessionPhase: 'RECRUITING',
          scheduleDate: date,
        },
      ],
      unscheduledSessions: [],
    }),
    { status: 200 },
  );
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe('月表示の取得', () => {
  it('月変更とアカウント変更の間、旧結果を表示せず失敗後に再取得する', async () => {
    let rejectMonth: (reason: Error) => void = () => {};
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(calendarResponse('旧予定', '2026-11-02'))
      .mockImplementationOnce(
        () =>
          new Promise<Response>((_, reject) => {
            rejectMonth = reject;
          }),
      )
      .mockResolvedValueOnce(calendarResponse('新予定', '2026-12-03'));
    vi.stubGlobal('fetch', fetcher);
    const view = render(
      <NuqsTestingAdapter searchParams="?month=2026-11" hasMemory>
        <CalendarView sessions={[]} remote viewerId="one" />
      </NuqsTestingAdapter>,
    );
    expect(await screen.findByText('旧予定')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '次月' }));
    await waitFor(() => expect(screen.queryByText('旧予定')).toBeNull());
    rejectMonth(new Error('offline'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    view.rerender(
      <NuqsTestingAdapter searchParams="?month=2026-11" hasMemory>
        <CalendarView sessions={[]} remote viewerId="two" />
      </NuqsTestingAdapter>,
    );
    expect(screen.queryByText('旧予定')).toBeNull();
    expect(await screen.findByText('新予定')).toBeTruthy();
  });
});

it('中断を無視する古い応答が新しい閲覧者の予定を上書きしない', async () => {
  let resolveOld: (response: Response) => void = () => {};
  const fetcher = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveOld = resolve;
        }),
    )
    .mockResolvedValueOnce(calendarResponse('新予定', '2026-11-03'));
  vi.stubGlobal('fetch', fetcher);
  const view = render(
    <NuqsTestingAdapter searchParams="?month=2026-11" hasMemory>
      <CalendarView sessions={[]} remote viewerId="one" />
    </NuqsTestingAdapter>,
  );
  view.rerender(
    <NuqsTestingAdapter searchParams="?month=2026-11" hasMemory>
      <CalendarView sessions={[]} remote viewerId="two" />
    </NuqsTestingAdapter>,
  );
  expect(await screen.findByText('新予定')).toBeTruthy();
  resolveOld(calendarResponse('旧予定', '2026-11-02'));
  await waitFor(() => expect(screen.queryByText('旧予定')).toBeNull());
  expect(screen.getByText('新予定')).toBeTruthy();
});
