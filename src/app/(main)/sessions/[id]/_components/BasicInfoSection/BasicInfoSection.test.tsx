import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { mockSession } from '../../__mocks__/detailMocks';
import { updateBasicInfoAction } from '../../actions';
import { BasicInfoSection } from './BasicInfoSection';

import { err, ok } from '@/types/result';

vi.mock('../../actions', () => ({ updateBasicInfoAction: vi.fn() }));
vi.mock('@/app/(main)/sessions/listQueries', () => ({
  markSessionListsDirty: vi.fn(),
}));

describe('基本情報の公開範囲', () => {
  beforeEach(() => {
    vi.mocked(updateBasicInfoAction).mockReset();
  });

  it('フォロワー限定公開のセッションだけ公開範囲を表示する', () => {
    const { rerender } = render(<BasicInfoSection session={mockSession} />);
    expect(screen.queryByText('フォロワー限定公開')).not.toBeInTheDocument();

    rerender(
      <BasicInfoSection
        session={{ ...mockSession, visibility: 'FOLLOWERS_ONLY' }}
      />,
    );
    expect(screen.getByText('公開範囲')).toBeVisible();
    expect(screen.getByText('フォロワー限定公開')).toBeVisible();
  });

  it.each([
    ['PUBLIC', 'FOLLOWERS_ONLY', false],
    ['FOLLOWERS_ONLY', 'PUBLIC', true],
  ] as const)('公開範囲を %s から %s に切り替えて保存できる', async (before, after, initiallyChecked) => {
    vi.mocked(updateBasicInfoAction).mockResolvedValue(ok(undefined));
    const user = userEvent.setup();
    render(
      <BasicInfoSection
        session={{ ...mockSession, visibility: before }}
        showEditButton
      />,
    );

    await user.click(screen.getByRole('button', { name: '基本情報を編集' }));
    const visibility = screen.getByRole('checkbox', {
      name: 'フォロワー限定公開',
    });
    expect(visibility).toHaveProperty('checked', initiallyChecked);
    expect(visibility).toHaveAccessibleDescription(
      'フォロワー限定に切り替えると非フォロワーには表示されません',
    );
    await user.click(visibility);
    expect(visibility).toHaveProperty('checked', !initiallyChecked);
    await user.click(screen.getByRole('button', { name: '保存' }));

    await waitFor(() =>
      expect(updateBasicInfoAction).toHaveBeenCalledWith(
        mockSession.gameSessionId,
        mockSession.updatedAt,
        expect.objectContaining({ visibility: after }),
      ),
    );
  });

  it('保存に失敗すると公開範囲が戻り、エラーが表示される', async () => {
    vi.mocked(updateBasicInfoAction).mockResolvedValue(
      err(new Error('基本情報の更新に失敗しました')),
    );
    const user = userEvent.setup();
    render(<BasicInfoSection session={mockSession} showEditButton />);

    await user.click(screen.getByRole('button', { name: '基本情報を編集' }));
    const visibility = screen.getByRole('checkbox', {
      name: 'フォロワー限定公開',
    });
    await user.click(visibility);
    expect(visibility).toBeChecked();
    await user.click(screen.getByRole('button', { name: '保存' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      '基本情報の更新に失敗しました',
    );
    expect(visibility).not.toBeChecked();
  });
});
