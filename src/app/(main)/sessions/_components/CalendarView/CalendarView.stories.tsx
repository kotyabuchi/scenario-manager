import { NuqsTestingAdapter } from 'nuqs/adapters/testing';

import {
  createMySession,
  toCalendarSession,
} from '../../__mocks__/sessionMocks';
import { CalendarView } from './CalendarView';

import type { Meta, StoryObj } from '@storybook/react';
import type {
  CalendarAvailabilityBlock,
  CalendarSession,
} from '../../interface';

const STORY_MONTH = '2026-12';

const createScheduledSession = (
  idSuffix: string,
  sessionName: string,
  startAt: string,
  endAt: string,
) =>
  toCalendarSession(
    createMySession({
      gameSessionId: `01ARZ3NDEKTSV4RRFFQ69G5F${idSuffix}`,
      sessionName,
      sessionPhase: 'PREPARATION',
      schedulePhase: 'CONFIRMED',
      scheduleDate: startAt,
      scheduleTimeBlocks: [{ startAt, endAt }],
    }),
  );

const scheduledSessions = [
  createScheduledSession(
    '01',
    '深淵の呼び声',
    '2026-12-01T19:00:00+09:00',
    '2026-12-01T22:00:00+09:00',
  ),
  createScheduledSession(
    '02',
    '廃線ラストトレイン卓',
    '2026-12-05T13:00:00+09:00',
    '2026-12-05T17:00:00+09:00',
  ),
  createScheduledSession(
    '03',
    '星降る夜の約束',
    '2026-12-19T19:00:00+09:00',
    '2026-12-19T22:00:00+09:00',
  ),
];

const availabilityBlocks: CalendarAvailabilityBlock[] = [
  2, 3, 4, 9, 10, 11, 16, 17, 18, 23, 24, 25,
].map((day) => ({
  gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
  sessionName: '夜明けのない図書館 タイマン',
  startAt: `${STORY_MONTH}-${String(day).padStart(2, '0')}T20:00:00+09:00`,
  endAt: `${STORY_MONTH}-${String(day + 1).padStart(2, '0')}T00:00:00+09:00`,
}));

const createFetcher =
  ({
    sessions = scheduledSessions,
    failure,
  }: {
    sessions?: CalendarSession[];
    failure?: 'calendar' | 'availability';
  } = {}): typeof fetch =>
  async (input) => {
    const { pathname, searchParams } = new URL(
      String(input),
      'http://storybook.local',
    );
    const month = searchParams.get('month')?.padStart(2, '0');
    const isStoryMonth = `${searchParams.get('year')}-${month}` === STORY_MONTH;

    if (pathname === '/api/sessions/calendar') {
      if (failure === 'calendar') return new Response(null, { status: 500 });
      return Response.json({ sessions: isStoryMonth ? sessions : [] });
    }
    if (pathname === '/api/sessions/calendar/availability') {
      if (failure === 'availability')
        return new Response(null, { status: 500 });
      return Response.json({ blocks: isStoryMonth ? availabilityBlocks : [] });
    }
    return new Response(null, { status: 404 });
  };

const meta = {
  title: 'Pages/Sessions/一覧/Components/CalendarView',
  component: CalendarView,
  tags: ['autodocs'],
  parameters: { nextjs: { navigation: { pathname: '/sessions' } } },
  globals: { viewport: { value: 'desktop1920', isRotated: false } },
  args: {
    viewerId: 'story',
    today: '2026-12-05',
    fetcher: createFetcher(),
  },
  decorators: [
    (Story, { parameters }) => {
      const searchParams = new URLSearchParams({
        view: 'calendar',
        month: STORY_MONTH,
      });
      if (parameters.showAvailability === true) {
        searchParams.set('availability', 'true');
      }

      return (
        <NuqsTestingAdapter hasMemory searchParams={searchParams.toString()}>
          <Story />
        </NuqsTestingAdapter>
      );
    },
  ],
} satisfies Meta<typeof CalendarView>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = { name: '既定' };

export const WithAvailability: Story = {
  name: '出したスケジュールを重ねた状態',
  parameters: { showAvailability: true },
};

export const BusyDay: Story = {
  name: '件数が多い日',
  args: {
    fetcher: createFetcher({
      sessions: [
        ...scheduledSessions,
        ...Array.from({ length: 6 }, (_, index) => {
          const hour = 14 + index;
          return createScheduledSession(
            String(10 + index),
            `星を探す旅と忘れられた王国 第${index + 1}話`,
            `2026-12-05T${hour}:00:00+09:00`,
            `2026-12-05T${hour + 1}:00:00+09:00`,
          );
        }),
      ],
    }),
  },
};

export const Overnight: Story = {
  name: '日をまたぐ日程',
  args: {
    fetcher: createFetcher({
      sessions: [
        ...scheduledSessions,
        createScheduledSession(
          '04',
          '真夜中の来訪者',
          '2026-12-12T22:00:00+09:00',
          '2026-12-13T02:00:00+09:00',
        ),
      ],
    }),
  },
};

export const Empty: Story = {
  name: '空',
  args: { fetcher: createFetcher({ sessions: [] }) },
};

export const Loading: Story = {
  name: '読み込み中',
  args: { fetcher: () => new Promise<Response>(() => {}) },
};

export const Failed: Story = {
  name: '取得失敗',
  args: { fetcher: createFetcher({ failure: 'calendar' }) },
};

export const AvailabilityFailed: Story = {
  name: '出したスケジュールの取得失敗',
  args: { fetcher: createFetcher({ failure: 'availability' }) },
  parameters: { showAvailability: true },
};
