import { composeStories } from '@storybook/react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Card } from './card';
import * as stories from './card.stories';

import { card } from '@/styles/recipes/card';

const { Default } = composeStories(stories);

describe('Card', () => {
  it('見出しと本文を表示する', () => {
    render(<Default />);

    expect(
      screen.getByRole('heading', { name: 'Card Title', level: 3 }),
    ).toBeInTheDocument();
    expect(screen.getByText('This is a default card.')).toBeInTheDocument();
  });

  it('既定の角丸とオーバーフローのクラスを付ける', () => {
    render(
      <Card asChild>
        <article>Card</article>
      </Card>,
    );

    expect(screen.getByRole('article')).toHaveClass(
      'card--radius_lg',
      'card--overflow_hidden',
    );
  });

  it('指定した角丸、オーバーフロー、インタラクションのクラスを付ける', () => {
    render(
      <Card asChild interactive overflow="visible" radius="md">
        <a href="#details">詳細</a>
      </Card>,
    );

    expect(screen.getByRole('link', { name: '詳細' })).toHaveClass(
      'card--radius_md',
      'card--overflow_visible',
      'card--interactive_true',
    );
  });

  it('asChild のボタンをキーボードで操作できる', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <Card asChild interactive>
        <button type="button" onClick={handleClick}>
          Open
        </button>
      </Card>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('枠線付きの面を使い、ホバーでは面と枠線の色だけを変える', () => {
    expect(card).toMatchObject({
      base: {
        bg: 'bg.card',
        borderWidth: 'hairline',
        borderStyle: 'solid',
        borderColor: 'border.paper',
        boxShadow: 'none',
      },
      variants: {
        radius: {
          md: { borderRadius: '3xl-minus' },
          lg: { borderRadius: '3xl' },
        },
        overflow: {
          hidden: { overflow: 'hidden' },
          visible: { overflow: 'visible' },
        },
        interactive: {
          true: {
            transitionProperty: 'background-color, border-color',
            transitionDuration: 'fast',
          },
        },
      },
    });

    expect(card).toHaveProperty('variants.interactive.true._hover', {
      bg: 'bg.cardHover',
      borderColor: 'border.paperStrong',
    });
  });

  it('選択中はホバーしても背景色と枠線色を維持する', () => {
    const selectedColors = {
      bg: 'primary.subtleHover',
      borderColor: 'border.focus',
    };

    expect(card).toHaveProperty('variants.interactive.true._currentPage', {
      ...selectedColors,
      _hover: selectedColors,
    });
  });
});
