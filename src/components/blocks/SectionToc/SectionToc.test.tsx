import { createRef } from 'react';
import { composeStories } from '@storybook/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SectionToc } from './SectionToc';
import * as stories from './SectionToc.stories';

const { Controlled } = composeStories(stories);

describe('SectionToc', () => {
  it('nav(目次) とリンクが描画される', () => {
    render(<Controlled />);
    const nav = screen.getByRole('navigation', { name: '目次' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '概要' })).toHaveAttribute(
      'href',
      '#overview',
    );
  });

  it('activeId のリンクに aria-current=location が付く', () => {
    render(<Controlled />);
    // Controlled の activeId は 'sessions'（関連セッション）
    expect(
      screen.getByRole('link', { name: '関連セッション' }),
    ).toHaveAttribute('aria-current', 'location');
    expect(screen.getByRole('link', { name: '概要' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('rows の現在地に aria-current=location が付き、見出しを参照できる', () => {
    render(
      <>
        <h2 id="detail-toc-title">シナリオの目次</h2>
        <SectionToc
          appearance="rows"
          ariaLabelledBy="detail-toc-title"
          sections={[
            { id: 'overview', label: '概要' },
            { id: 'sessions', label: '関連セッション' },
          ]}
        />
      </>,
    );
    expect(
      screen.getByRole('navigation', { name: 'シナリオの目次' }),
    ).toHaveAttribute('aria-labelledby', 'detail-toc-title');
    expect(screen.getByRole('link', { name: '概要' })).toHaveAttribute(
      'aria-current',
      'location',
    );
    expect(
      screen.getByRole('link', { name: '関連セッション' }),
    ).not.toHaveAttribute('aria-current');
  });

  it('tablist/tab role は使わない（タブに見せない）', () => {
    render(<Controlled />);
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('指定したペインだけをスクロールする', () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(
      <div ref={ref}>
        <SectionToc
          sections={[{ id: 'pane-target', label: '対象' }]}
          scrollContainerRef={ref}
        />
        <section id="pane-target">内容</section>
      </div>,
    );
    const root = container.firstElementChild;
    if (!(root instanceof HTMLElement)) throw new Error('ペインがありません');
    const scrollTo = vi.fn();
    root.scrollTo = scrollTo;
    fireEvent.click(screen.getByRole('link', { name: '対象' }));
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
  });

  it('セクションが空なら何も描画しない', () => {
    render(<SectionToc sections={[]} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
