import { describe, expect, it } from 'vitest';

import { mockSession } from '../__mocks__/detailMocks';
import { toSessionDetailView } from '../viewModel';

import type { SessionDetail } from '../../interface';

const session = {
  gameSessionId: 'session',
  sessionName: '卓',
  sessionPhase: 'RECRUITING',
  schedulePhase: 'ADJUSTING',
  scheduleDate: null,
  scheduleConfirmedAt: null,
  sessionDescription: '',
  isBeginnerFriendly: false,
  visibility: 'FOLLOWERS_ONLY',
  maxParticipantCount: 4,
  remainingSeatCount: 3,
  tools: null,
  createdAt: mockSession.createdAt,
  updatedAt: '2026-01-01',
  sessionMemo: '秘密',
  scenario: null,
  scheduleTimeBlocks: [],
  links: [],
  keeper: null,
  creator: { userId: 'owner', userName: 'owner' },
  participants: [
    {
      userId: 'player',
      participantType: 'PLAYER',
      participantStatus: 'CONFIRMED',
      characterSheetUrl: 'https://private.test/sheet',
      applicationMessage: '非公開',
      user: {
        userId: 'player',
        userName: 'player',
        nickname: null,
        image: null,
        email: 'private@example.test',
      },
    },
  ],
} as unknown as SessionDetail;

describe('詳細の公開範囲', () => {
  it('ゲスト向け詳細に募集開始日時を保持する', () => {
    const view = toSessionDetailView(mockSession, 'guest', null);
    expect(view.createdAt).toBe(mockSession.createdAt);
  });

  it('ゲスト向け詳細に残り席数とツール名を保持する', () => {
    const view = toSessionDetailView(
      { ...mockSession, remainingSeatCount: 0, tools: 'ココフォリア' },
      'guest',
      null,
    );
    expect(view.remainingSeatCount).toBe(0);
    expect(view.tools).toBe('ココフォリア');
  });

  it('ゲストに私有列を渡さず提出済みだけ表示できる', () => {
    const view = toSessionDetailView(session, 'guest', null);
    expect(view.visibility).toBe('FOLLOWERS_ONLY');
    expect(view).not.toHaveProperty('sessionMemo');
    expect(view.participants[0]).toMatchObject({
      characterSheetUrl: null,
      hasCharacterSheet: true,
    });
    expect(JSON.stringify(view)).not.toContain('private.test');
    expect(JSON.stringify(view)).not.toContain('private@example.test');
    expect(JSON.stringify(view)).not.toContain('非公開');
  });
  it('未確定の参加者は主催者と本人にだけ渡す', () => {
    const pending = {
      ...session.participants[0],
      userId: 'applicant',
      participantStatus: 'PENDING',
      user: {
        ...session.participants[0]?.user,
        userId: 'applicant',
        userName: '申請者',
      },
    } as SessionDetail['participants'][number];
    const withPending = {
      ...session,
      participants: [...session.participants, pending],
    } as SessionDetail;
    const ids = (
      role: Parameters<typeof toSessionDetailView>[1],
      userId: string | null,
    ) =>
      toSessionDetailView(withPending, role, userId).participants.map(
        (p) => p.userId,
      );

    expect(ids('guest', null)).toEqual(['player']);
    expect(
      JSON.stringify(toSessionDetailView(withPending, 'guest', null)),
    ).not.toContain('申請者');
    expect(ids('participant', 'player')).toEqual(['player']);
    expect(ids('participant', 'applicant')).toEqual(['player', 'applicant']);
    expect(ids('manager', 'owner')).toEqual(['player', 'applicant']);
  });
  it('本人と主催の操作に必要な値だけを保つ', () => {
    expect(
      toSessionDetailView(session, 'participant', 'player').participants[0]
        ?.characterSheetUrl,
    ).toBe('https://private.test/sheet');
    expect(toSessionDetailView(session, 'manager', 'owner').sessionMemo).toBe(
      '秘密',
    );
  });
});
