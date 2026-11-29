import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { describe, expect, it, vi } from 'vitest';

import { createMySession } from '../../__mocks__/sessionMocks';
import { SessionList } from './SessionList';

import type { Route } from 'next';

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}));

describe('SessionList', () => {
  it('履歴の詳細リンクのクエリを除いて現在地を判定する', () => {
    const gameSessionId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
    vi.mocked(usePathname).mockReturnValue(
      `/sessions/history/${gameSessionId}`,
    );
    render(
      <SessionList
        sessions={[
          createMySession({ gameSessionId, sessionName: '過去のセッション' }),
        ]}
        getHref={(session) =>
          `/sessions/history/${session.gameSessionId}?roles=PLAYER` as Route
        }
      />,
    );

    const link = screen.getByRole('link', { name: /過去のセッション/ });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveAttribute(
      'href',
      `/sessions/history/${gameSessionId}?roles=PLAYER`,
    );
  });
});
