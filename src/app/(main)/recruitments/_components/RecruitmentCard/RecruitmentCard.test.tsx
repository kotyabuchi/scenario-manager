import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createPublicSession } from '../../../sessions/__mocks__/sessionMocks';
import { RecruitmentCard } from './RecruitmentCard';
import { formatDateBlock, formatSeatLabel } from './recruitmentCardLabels';

const session = createPublicSession({
  sessionName: '月蝕の灯台守 新規PL募集',
  sessionDescription: '港町の失踪事件を調査します。',
  scheduleDate: '2026-12-13',
  keeperName: 'しおり',
});
const href = `/recruitments/${session.gameSessionId}` as const;

describe('募集カードの表示用ラベル', () => {
  it('空席があるときは残り席と定員を表示する', () => {
    expect(formatSeatLabel(2, 4)).toEqual({
      status: '残り2席',
      capacity: '/ 4人',
    });
  });

  it('満席、定員なし、残り席が不明な状態を区別する', () => {
    expect(formatSeatLabel(0, 4)).toEqual({ status: '満席' });
    expect(formatSeatLabel(null, null)).toEqual({ status: '定員なし' });
    expect(formatSeatLabel(0, 0)).toEqual({ status: '定員なし' });
    expect(formatSeatLabel(null, 4)).toEqual({ status: '定員 4人' });
  });

  it('最初の日程ブロックを優先し、日本時間の日付と曜日を求める', () => {
    expect(
      formatDateBlock(
        [
          { startAt: '2026-12-12T15:00:00Z', endAt: '2026-12-12T19:00:00Z' },
          { startAt: '2026-12-20T06:00:00Z', endAt: '2026-12-20T10:00:00Z' },
        ],
        '2026-12-19',
      ),
    ).toEqual({
      dateTime: '2026-12-13',
      month: '12月',
      day: '13',
      weekday: '日',
    });
  });

  it('日程ブロックが無ければ一覧の日付を使い、両方が無ければ未定になる', () => {
    const date = {
      dateTime: '2026-12-13',
      month: '12月',
      day: '13',
      weekday: '日',
    };
    expect(formatDateBlock(undefined, '2026-12-13')).toEqual(date);
    expect(formatDateBlock([], '2026-12-13T00:00:00+09:00')).toEqual(date);
    expect(formatDateBlock([], '2026-12-13T00:00:00')).toEqual(date);
    expect(formatDateBlock([], null)).toBeNull();
  });
});

describe('募集カードの描画', () => {
  it('見出しのリンクに遷移先を設定し、開催日の確定した募集を表示する', () => {
    render(
      <RecruitmentCard session={session} href={href} isSelected={false} />,
    );

    expect(screen.getByRole('article')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: session.sessionName }),
    ).toBeInTheDocument();
    const link = screen.getByRole('link', { name: session.sessionName });
    expect(link).toHaveAttribute('href', href);
    expect(link).not.toHaveAttribute('aria-current');
    expect(screen.getByText('12月13日（日）').closest('time')).toHaveAttribute(
      'datetime',
      '2026-12-13',
    );
    expect(screen.getByText(session.systemName)).toBeInTheDocument();
    expect(screen.getByText('募集中')).toBeInTheDocument();
    expect(screen.getByText(session.sessionDescription)).toBeInTheDocument();
    expect(screen.getByText('GM しおり')).toBeInTheDocument();
    expect(screen.getByText('し')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('3〜4時間')).toBeInTheDocument();
    expect(screen.getByText('残り2席')).toBeInTheDocument();
    expect(screen.getByText('/ 4人')).toBeInTheDocument();
    expect(screen.queryByText('初心者歓迎')).not.toBeInTheDocument();
  });

  it('日程とGMが未定で定員の無い募集を表示する', () => {
    render(
      <RecruitmentCard
        session={{
          ...session,
          scheduleDate: null,
          keeperName: null,
          remainingSeatCount: null,
          maxPlayer: null,
        }}
        href={href}
        isSelected={false}
      />,
    );

    expect(screen.getByText('未定')).toBeInTheDocument();
    expect(screen.getByText('日程調整')).toBeInTheDocument();
    expect(screen.getByText('GM 未定')).toBeInTheDocument();
    expect(screen.getByText('定員なし')).toBeInTheDocument();
  });

  it('準備中、初心者歓迎、満席を表示し、選択中はリンクに現在位置を付ける', () => {
    const detailHref = `/sessions/${session.gameSessionId}` as const;
    render(
      <RecruitmentCard
        session={{
          ...session,
          sessionPhase: 'PREPARATION',
          remainingSeatCount: 0,
          isBeginnerFriendly: true,
        }}
        href={detailHref}
        isSelected
      />,
    );

    expect(screen.getByText('準備中')).toBeInTheDocument();
    expect(screen.getByText('初心者歓迎')).toBeInTheDocument();
    expect(screen.getByText('満席')).toBeInTheDocument();
    expect(screen.queryByText('/ 4人')).not.toBeInTheDocument();
    const link = screen.getByRole('link', { name: session.sessionName });
    expect(link).toHaveAttribute('href', detailHref);
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('article')).not.toHaveAttribute('aria-current');
  });
});
