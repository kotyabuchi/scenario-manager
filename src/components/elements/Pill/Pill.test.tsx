import { composeStories } from '@storybook/react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Pill } from './Pill';
import * as stories from './Pill.stories';
import { pill } from './styles';

const { Default } = composeStories(stories);

describe('Pill', () => {
  it.each([
    ['xs', 'badge.role'],
    ['sm', 'lg'],
    ['md', 'lg-plus'],
  ] as const)('size=%sに対応する角丸を設定する', (size, borderRadius) => {
    expect(pill.raw({ size })).toMatchObject({ borderRadius });
  });

  it('静的なラベルを表示する', () => {
    render(<Default />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('ラベル')).toBeInTheDocument();
  });

  it('dot=true でドットが表示される', () => {
    render(
      <Pill tone="pink" dot>
        募集中
      </Pill>,
    );

    expect(screen.getByTestId('pill-dot')).toBeInTheDocument();
  });

  it('dot 未指定でドットが表示されない', () => {
    render(<Default />);

    expect(screen.queryByTestId('pill-dot')).not.toBeInTheDocument();
  });
});
