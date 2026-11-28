import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { completedSession } from '../__mocks__/detailMocks';
import { SessionDetailContent } from './SessionDetailContent';

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('next/navigation')>()),
  usePathname: () => '/sessions/session-1',
  useSearchParams: () => new URLSearchParams(),
}));

describe('SessionDetailContent', () => {
  it('詳細タイトルをレベル1の見出しとして表示する', () => {
    render(
      <SessionDetailContent
        session={completedSession}
        timeline={[]}
        userRole="guest"
        currentUserId={null}
      />,
    );

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: completedSession.sessionName,
      }),
    ).toBeInTheDocument();
  });
});
