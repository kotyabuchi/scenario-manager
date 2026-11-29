import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BrowsePanel } from './BrowsePanel';
import { BrowsePanelHeader } from './BrowsePanelHeader';

describe('BrowsePanel', () => {
  it('見出しを参照する section のランドマークを表示する', () => {
    render(
      <BrowsePanel aria-labelledby="filter-title">
        <BrowsePanelHeader id="filter-title" title="絞り込み" />
        <p>ゲームシステム</p>
      </BrowsePanel>,
    );

    const region = screen.getByRole('region', { name: '絞り込み' });

    expect(region.tagName).toBe('SECTION');
    expect(region).toHaveAttribute('aria-labelledby', 'filter-title');
    expect(within(region).getByText('ゲームシステム')).toBeInTheDocument();
  });

  it('縮めた一覧のナビゲーション名を固定ヘッダーの見出しから取得する', () => {
    render(
      <BrowsePanel
        as="nav"
        layout="compact"
        aria-labelledby="compact-title"
        fixedHeader={<BrowsePanelHeader id="compact-title" title="募集" />}
      >
        <a href="#recruitment">週末の募集</a>
      </BrowsePanel>,
    );

    const navigation = screen.getByRole('navigation', { name: '募集' });

    expect(
      within(navigation).getByRole('link', { name: '週末の募集' }),
    ).toBeInTheDocument();
  });
});
