import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createPublicSession } from '../../__mocks__/sessionMocks';
import { SessionList } from './SessionList';

vi.mock('next/navigation', () => ({
  usePathname: () => '/recruitments/01ARZ3NDEKTSV4RRFFQ69G5FAV',
}));

describe('SessionList', () => {
  it('開いている募集のカードだけを現在地として示す', () => {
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
});
