import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { BrowseFilterClearButton } from './BrowseFilterClearButton';
import { BrowsePanelHeader } from './BrowsePanelHeader';

describe('BrowsePanelHeader', () => {
  it('既定で h2 を表示する', () => {
    render(<BrowsePanelHeader title="絞り込み" />);

    expect(
      screen.getByRole('heading', { level: 2, name: '絞り込み' }),
    ).toBeInTheDocument();
  });

  it('指定された h1 と件数・説明・アクションを表示する', () => {
    render(
      <BrowsePanelHeader
        level="h1"
        title="セッション"
        titleAddon={<span>12件</span>}
        description="参加・主催しているセッション"
        actions={<button type="button">セッションを作成</button>}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'セッション' }),
    ).toBeInTheDocument();
    expect(screen.getByText('12件')).toBeInTheDocument();
    expect(
      screen.getByText('参加・主催しているセッション'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'セッションを作成' }),
    ).toBeInTheDocument();
  });

  it('共通のクリアボタンから指定した操作を実行する', async () => {
    const user = userEvent.setup();
    const handleClear = vi.fn();

    render(
      <BrowsePanelHeader
        title="絞り込み"
        actions={
          <BrowseFilterClearButton label="条件をクリア" onClick={handleClear} />
        }
      />,
    );

    await user.click(screen.getByRole('button', { name: '条件をクリア' }));
    expect(handleClear).toHaveBeenCalledOnce();
  });
});
