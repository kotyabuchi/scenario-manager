import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import { describe, expect, it, vi } from 'vitest';

import {
  createMySession,
  createPublicSession,
} from '../../__mocks__/sessionMocks';
import { SessionList } from './SessionList';

import type { Route } from 'next';

vi.mock('next/navigation', () => ({
  usePathname: vi.fn(),
}));

describe('SessionList', () => {
  it('開いている募集のカードだけを現在地として示す', () => {
    vi.mocked(usePathname).mockReturnValue(
      '/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAV',
    );
    render(
      <SessionList
        variant="public"
        sessions={[
          createPublicSession({
            gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAV',
            sessionName: '選択中',
          }),
          createPublicSession({
            gameSessionId: '01ARZ3NDEKTSV4RRFFQ69G5FAW',
            sessionName: '他の募集',
          }),
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: /選択中/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /他の募集/ })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('履歴の詳細リンクのクエリを除いて現在地を判定する', () => {
    const gameSessionId = '01ARZ3NDEKTSV4RRFFQ69G5FAV';
    vi.mocked(usePathname).mockReturnValue(
      `/sessions/history/${gameSessionId}`,
    );
    render(
      <SessionList
        variant="my"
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
