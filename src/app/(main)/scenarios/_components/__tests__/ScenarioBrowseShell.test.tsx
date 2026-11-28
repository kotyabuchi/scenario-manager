// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ScenarioBrowseShell } from '../ScenarioBrowseShell';

import { twoPaneStyles } from '@/components/blocks/TwoPaneLayout';

const SCENARIO_PATH = '/scenarios/01ARZ3NDEKTSV4RRFFQ69G5FAV';
const navigation = vi.hoisted(() => ({ pathname: '/scenarios' }));

vi.mock('next/navigation', () => ({ usePathname: () => navigation.pathname }));

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ScenarioBrowseShell', () => {
  it('詳細を直開きすると一覧と詳細の領域を表示し、スライドしない', () => {
    navigation.pathname = SCENARIO_PATH;
    render(
      <ScenarioBrowseShell list={<p>検索結果</p>}>
        <h1>シナリオ名</h1>
      </ScenarioBrowseShell>,
    );

    const list = screen.getByRole('region', { name: 'シナリオ一覧' });
    const detail = screen.getByRole('region', { name: 'シナリオ詳細' });
    expect(list).toHaveTextContent('検索結果');
    expect(detail).toHaveTextContent('シナリオ名');
    expect(detail.parentElement).toHaveAttribute('data-pane-open', 'true');
    expect(detail).not.toHaveClass(twoPaneStyles.detailPaneSlideIn);
  });

  it('一覧から詳細へ遷移しても一覧を保持し、詳細をスライドする', () => {
    navigation.pathname = '/scenarios';
    const list = <p>検索結果</p>;
    const { rerender } = render(<ScenarioBrowseShell list={list} />);
    const listPane = screen.getByRole('region', { name: 'シナリオ一覧' });

    expect(listPane.parentElement).toHaveAttribute('data-pane-open', 'false');
    expect(
      screen.queryByRole('region', { name: 'シナリオ詳細' }),
    ).not.toBeInTheDocument();

    navigation.pathname = SCENARIO_PATH;
    rerender(
      <ScenarioBrowseShell list={list}>
        <h1>シナリオ名</h1>
      </ScenarioBrowseShell>,
    );

    expect(screen.getByRole('region', { name: 'シナリオ一覧' })).toBe(listPane);
    expect(listPane.parentElement).toHaveAttribute('data-pane-open', 'true');
    expect(screen.getByRole('region', { name: 'シナリオ詳細' })).toHaveClass(
      twoPaneStyles.detailPaneSlideIn,
    );
  });

  it('ID の形式が正しくない URL でも詳細ペインを開き、中身（404）を見せる', () => {
    navigation.pathname = '/scenarios/not-a-scenario-id';
    render(
      <ScenarioBrowseShell list={<p>検索結果</p>}>
        <h1>ページが見つかりません</h1>
      </ScenarioBrowseShell>,
    );

    expect(
      screen.getByRole('region', { name: 'シナリオ詳細' }),
    ).toHaveTextContent('ページが見つかりません');
  });
});
