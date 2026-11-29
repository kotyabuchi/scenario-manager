import { describe, expect, it } from 'vitest';

import { toSessionDetailView } from '../viewModel';

import type { SessionDetail } from '../../interface';

const session = {
  gameSessionId: 'session',
  sessionName: '卓',
  sessionPhase: 'RECRUITING',
  schedulePhase: 'ADJUSTING',
  scheduleDate: null,
  sessionDescription: '',
  isBeginnerFriendly: false,
  visibility: 'FOLLOWERS_ONLY',
  maxParticipantCount: 4,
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
