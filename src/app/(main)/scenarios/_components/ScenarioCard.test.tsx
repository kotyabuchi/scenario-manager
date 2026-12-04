import { composeStories } from '@storybook/react';
import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';

import * as stories from './ScenarioCard.stories';

const { Default, Preview } = composeStories(stories);

it('一覧のシナリオ名は既定でレベル2の見出しになる', () => {
  render(<Default />);

  expect(
    screen.getByRole('heading', { name: '海辺のあいまいな約束', level: 2 }),
  ).toBeVisible();
});

it('プレビューは記事として表示され、リンクを持たない', () => {
  render(<Preview />);

  const card = within(screen.getByRole('article'));
  expect(
    card.getByRole('heading', { name: '海辺のあいまいな約束', level: 3 }),
  ).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

it('画像付きのカードでも見出しのシナリオ名を一度だけ読み上げる', () => {
  render(
    <Default
      scenario={{
        scenarioId: 's1',
        name: '海辺のあいまいな約束',
        scenarioImageUrl: '/scenario-cover.png',
        system: { name: 'CoC 6版', color: '' },
        description: null,
        minPlayer: 3,
        maxPlayer: 4,
        minPlaytime: 180,
        maxPlaytime: 300,
      }}
    />,
  );
  expect(screen.getByAltText('')).toBeInTheDocument();
  expect(screen.getByRole('link')).not.toHaveAccessibleName(
    /海辺のあいまいな約束.*海辺のあいまいな約束/,
  );
});
