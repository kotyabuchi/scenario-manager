import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthPromptDialog } from './AuthPromptDialog';

const MESSAGE = 'お気に入りに追加するにはログインが必要です。';

const TestDialog = () => {
  const [open, setOpen] = useState(true);

  return (
    <AuthPromptDialog
      open={open}
      request={{ message: MESSAGE }}
      onClose={() => setOpen(false)}
      onContinue={vi.fn()}
    />
  );
};

describe('AuthPromptDialog', () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([
      new DOMRect(0, 0, 1, 1),
    ] as unknown as DOMRectList);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('開くと「Discordで続ける」にフォーカスが付き、認証を開始できる', async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();
    render(
      <AuthPromptDialog
        open
        request={{ message: MESSAGE }}
        onClose={vi.fn()}
        onContinue={onContinue}
      />,
    );

    const continueButton = screen.getByRole('button', {
      name: 'Discordで続ける',
    });
    await waitFor(() => expect(continueButton).toHaveFocus());
    await user.click(continueButton);
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('「あとで」を押すとダイアログを閉じる', async () => {
    const user = userEvent.setup();
    render(<TestDialog />);

    await user.click(screen.getByRole('button', { name: 'あとで' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('操作理由を aria-describedby でダイアログに関連付ける', () => {
    render(<TestDialog />);

    const dialog = screen.getByRole('dialog', { name: 'ログイン / 新規登録' });
    expect(dialog).toHaveAttribute(
      'aria-describedby',
      screen.getByText(MESSAGE).id,
    );
    expect(dialog).toHaveAccessibleDescription(MESSAGE);
  });
});
