import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ParticipantsSection } from './ParticipantsSection';

import { SessionPhases } from '@/db/enum';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/sessions/session-1',
  useSearchParams: () => new URLSearchParams(),
}));

describe('ParticipantsSection', () => {
  it('manager かつ RECRUITING のとき申請管理ボタンを表示する', () => {
    render(
      <ParticipantsSection
        participants={[]}
        userRole="manager"
        currentUserId={null}
        maxPlayer={4}
        creatorUserId="creator-1"
        sessionId="session-1"
        sessionPhase={SessionPhases.RECRUITING.value}
      />,
    );

    expect(screen.getByRole('link', { name: '申請管理' })).toBeInTheDocument();
  });

  it('manager でも COMPLETED のとき申請管理ボタンを表示しない', () => {
    render(
      <ParticipantsSection
        participants={[]}
        userRole="manager"
        currentUserId={null}
        maxPlayer={4}
        creatorUserId="creator-1"
        sessionId="session-1"
        sessionPhase={SessionPhases.COMPLETED.value}
      />,
    );

    expect(
      screen.queryByRole('link', { name: '申請管理' }),
    ).not.toBeInTheDocument();
  });
});
