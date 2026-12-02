// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import UserProfileLoading from './loading';

describe('UserProfileLoading', () => {
  it('読み込み中の状態を一度伝える', () => {
    render(<UserProfileLoading />);

    const status = screen.getByRole('status', {
      name: '公開プロフィールを読み込み中',
    });
    expect(screen.getAllByRole('status', { hidden: true })).toEqual([status]);
  });
});
