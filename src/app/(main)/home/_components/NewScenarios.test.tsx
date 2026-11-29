import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { mockNewScenarios } from './_mocks';
import { NewScenarios } from './NewScenarios';

describe('NewScenarios', () => {
  it('取得失敗時は空表示と区別して再試行を案内する', () => {
    render(<NewScenarios scenarios={null} />);
    expect(
      screen.getByText('読み込めませんでした。時間をおいて再度お試しください'),
    ).toBeVisible();
    expect(screen.queryByText('新着シナリオはまだありません')).toBeNull();
  });

  it('新着おすすめシナリオ4件と一覧へのリンクを表示する', () => {
    render(<NewScenarios scenarios={mockNewScenarios} />);

    const section = screen.getByRole('region', {
      name: '新着おすすめシナリオ',
    });
    expect(
      within(section).getByRole('heading', {
        level: 2,
        name: '新着おすすめシナリオ',
      }),
    ).toBeInTheDocument();
    expect(
      within(section).getByRole('link', { name: 'シナリオを探す' }),
    ).toHaveAttribute('href', '/scenarios');
    expect(within(section).getAllByRole('link')).toHaveLength(5);
    for (const scenario of mockNewScenarios) {
      expect(
        within(section).getByRole('heading', { level: 3, name: scenario.name }),
      ).toBeVisible();
      expect(
        within(section).getByRole('link', { name: new RegExp(scenario.name) }),
      ).toHaveAttribute('href', `/scenarios/${scenario.scenarioId}`);
    }
  });

  it('新着がない場合もシナリオを探せる', () => {
    render(<NewScenarios scenarios={[]} />);

    expect(
      screen.getByText('新着シナリオはまだありません'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'シナリオを探す' }),
    ).toHaveAttribute('href', '/scenarios');
  });
});
