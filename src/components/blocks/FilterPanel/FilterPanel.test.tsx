import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter, type UrlUpdateEvent } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';

import { FilterPanel } from './FilterPanel';
import { useFilterDraft } from './useFilterDraft';
import { useFilterState } from './useFilterState';

import type { ScenarioCategoryCounts } from '@/app/(main)/scenarios/interface';

const LOGGED_IN_CATEGORY_COUNTS: ScenarioCategoryCounts = {
  all: 128,
  fav: 12,
  played: 34,
  unplayed: 94,
};

const LOGGED_OUT_CATEGORY_COUNTS: ScenarioCategoryCounts = {
  all: 128,
  fav: null,
  played: null,
  unplayed: null,
};

const ImmediateFilters = () => {
  const filterState = useFilterState();
  return (
    <>
      <output data-testid="active-filter-count">
        {filterState.activeFilterCount}
      </output>
      <FilterPanel
        systems={[]}
        tags={[{ tagId: 'tag1', name: 'グロ' }]}
        filterState={filterState}
      />
    </>
  );
};

const ImmediateCategoryFilters = ({
  categoryCounts,
  onRequireLogin,
}: {
  categoryCounts: ScenarioCategoryCounts;
  onRequireLogin?: (() => void) | undefined;
}) => (
  <FilterPanel
    systems={[]}
    tags={[]}
    filterState={useFilterState()}
    categoryCounts={categoryCounts}
    onRequireLogin={onRequireLogin}
  />
);

const DraftCategoryFilters = () => {
  const filterState = useFilterDraft();
  return (
    <>
      <output data-testid="active-filter-count">
        {filterState.activeFilterCount}
      </output>
      <FilterPanel
        systems={[]}
        tags={[]}
        filterState={filterState}
        categoryCounts={LOGGED_IN_CATEGORY_COUNTS}
      />
    </>
  );
};

const setup = (query = '') => {
  const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
  const view = (searchParams: string) => (
    <NuqsTestingAdapter
      searchParams={searchParams}
      hasMemory
      onUrlUpdate={onUrlUpdate}
    >
      <ImmediateFilters />
    </NuqsTestingAdapter>
  );
  const { rerender } = render(view(query));
  return {
    user: userEvent.setup(),
    onUrlUpdate,
    navigate: (searchParams: string) => rerender(view(searchParams)),
  };
};

describe('FilterPanelの即時適用モード', () => {
  it('クリックとSpaceで指定なし・含む・除外を巡り、次の操作を読み上げられる', async () => {
    const { user, onUrlUpdate } = setup();
    const row = screen.getByRole('checkbox', { name: 'グロ（指定なし）' });
    expect(row).toHaveAccessibleDescription('押すと含むに切り替わります');
    await user.click(row);
    await waitFor(() => expect(row).toHaveAccessibleName('グロ（含む）'));
    await user.keyboard(' ');
    await waitFor(() => expect(row).toHaveAccessibleName('グロ（除外）'));
    expect(row).toHaveAccessibleDescription('押すと条件を解除します');
    expect(within(row).getByText('除外')).toBeVisible();
    expect(screen.getByTestId('active-filter-count')).toHaveTextContent('1');
    await waitFor(() =>
      expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('notTags')).toBe(
        'tag1',
      ),
    );
    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.has('tags')).toBe(false);
    await user.keyboard(' ');
    await waitFor(() => expect(row).toHaveAccessibleName('グロ（指定なし）'));
    expect(row).toHaveFocus();
  });

  it('すべての除外を適用数に数え、クリアでURLから外す', async () => {
    const { user, onUrlUpdate } = setup(
      '?notTags=tag1&notSystems=sys1&notQ=霧&notAuthor=山田&notIs=fav',
    );
    expect(screen.getByTestId('active-filter-count')).toHaveTextContent('5');
    await user.click(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    );
    await waitFor(() =>
      expect(onUrlUpdate.mock.lastCall?.[0].queryString).toBe(''),
    );
  });

  it('分類を先頭に件数付きのラジオとして表示し、選択を即時にURLへ反映する', async () => {
    const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
    const user = userEvent.setup();
    render(
      <NuqsTestingAdapter hasMemory onUrlUpdate={onUrlUpdate}>
        <ImmediateCategoryFilters categoryCounts={LOGGED_IN_CATEGORY_COUNTS} />
      </NuqsTestingAdapter>,
    );

    const category = screen.getByRole('radiogroup', { name: '分類' });
    expect(
      within(category).getByRole('radio', { name: /^すべて\s*128件$/ }),
    ).toBeChecked();
    expect(
      within(category).getByRole('radio', { name: /^お気に入り\s*12件$/ }),
    ).toBeVisible();
    expect(
      within(category).getByRole('radio', { name: /^プレイ済み\s*34件$/ }),
    ).toBeVisible();
    expect(
      within(category).getByRole('radio', { name: /^未プレイ\s*94件$/ }),
    ).toBeVisible();

    await user.click(
      within(category).getByRole('radio', { name: /^お気に入り\s*12件$/ }),
    );
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.lastCall?.[0].searchParams.get('is')).toBe('fav');
  });

  it('分類件数がない選択肢では条件を変えずログインを促す', async () => {
    const onUrlUpdate = vi.fn<(event: UrlUpdateEvent) => void>();
    const onRequireLogin = vi.fn();
    const user = userEvent.setup();
    render(
      <NuqsTestingAdapter hasMemory onUrlUpdate={onUrlUpdate}>
        <ImmediateCategoryFilters
          categoryCounts={LOGGED_OUT_CATEGORY_COUNTS}
          onRequireLogin={onRequireLogin}
        />
      </NuqsTestingAdapter>,
    );

    const category = screen.getByRole('radiogroup', { name: '分類' });
    expect(
      within(category).getByRole('radio', { name: 'お気に入り' }),
    ).toBeVisible();
    expect(within(category).queryByText('12件')).not.toBeInTheDocument();

    const favorite = within(category).getByRole('radio', {
      name: 'お気に入り',
    });
    favorite.focus();
    await user.keyboard(' ');
    expect(onRequireLogin).toHaveBeenCalledTimes(1);
    expect(onUrlUpdate).not.toHaveBeenCalled();
    expect(favorite).toHaveFocus();
    // jsdom は取り消した選択で本物のラジオの checked を戻さないため、選択状態は Ark の状態で確かめる
    // （本物のラジオが戻ることは E2E の「未ログインでお気に入りを選ぶとログインを促す」で確かめる）
    const items = category.querySelectorAll<HTMLElement>('[data-part="item"]');
    expect(Array.from(items, (item) => item.dataset.state)).toEqual([
      'checked',
      'unchecked',
      'unchecked',
      'unchecked',
    ]);
  });

  it('categoryCountsがないと分類を表示しない', () => {
    setup();
    expect(
      screen.queryByRole('radiogroup', { name: '分類' }),
    ).not.toBeInTheDocument();
  });

  it('分類と作者を適用数に数え、クリアでis・author・unmatchedも外す', async () => {
    const { user, onUrlUpdate } = setup(
      '?is=played&author=%E5%B1%B1%E7%94%B0&unmatched=tags%3A%E4%B8%8D%E6%98%8E',
    );
    expect(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    ).toBeVisible();
    expect(screen.getByTestId('active-filter-count')).toHaveTextContent('2');

    await user.click(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    );
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.lastCall?.[0].queryString).toBe('');
  });

  it.each([
    ['プレイ人数', '2人 ～ 10人+', '1人 ～ 10人+'],
    ['プレイ時間', '2h ～ 20h+', '1h ～ 20h+'],
  ])('URL未設定の%sも、編集直後のクリアで表示を初期値に戻す', async (name, edited, cleared) => {
    const { user, onUrlUpdate } = setup('?tags=tag1');
    const [minimum] = await screen.findAllByRole('slider', { name });
    minimum?.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(edited)).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    );
    expect(screen.getByText(cleared)).toBeVisible();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 400));
    });
    expect(onUrlUpdate).toHaveBeenCalledTimes(1);
    expect(onUrlUpdate.mock.lastCall?.[0].queryString).toBe('');
    expect(screen.getByText(cleared)).toBeVisible();
  });

  it('編集直後のクリアで保留中の検索も取り消し、条件を復活させない', async () => {
    const { user, onUrlUpdate } = setup('?minPlayer=3');
    const [minPlayer] = await screen.findAllByRole('slider', {
      name: 'プレイ人数',
    });
    minPlayer?.focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByText('4人 ～ 10人+')).toBeVisible();
    await user.click(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    );
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    // debounceの300msが過ぎても、クリア済みのURLと表示を維持する。
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 400));
    });
    expect(onUrlUpdate).toHaveBeenCalledTimes(1);
    expect(onUrlUpdate.mock.lastCall?.[0].queryString).toBe('');
    expect(screen.getByText('1人 ～ 10人+')).toBeVisible();
  });

  it('URLへ反映される前も連続キー操作を表示し、確定後も値を維持する', async () => {
    const { user, onUrlUpdate } = setup('');
    const [minPlayer] = await screen.findAllByRole('slider', {
      name: 'プレイ人数',
    });
    expect(minPlayer).toBeDefined();
    minPlayer?.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByText('3人 ～ 10人+')).toBeVisible();
    expect(onUrlUpdate).not.toHaveBeenCalled();
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.calls[0]?.[0].searchParams.get('minPlayer')).toBe(
      '3',
    );
    await waitFor(() => expect(screen.getByText('3人 ～ 10人+')).toBeVisible());
  });

  it('クリアとURLの履歴移動を人数・時間の両方へ反映する', async () => {
    const { user, onUrlUpdate, navigate } = setup(
      '?minPlayer=3&maxPlayer=5&minPlaytime=4&maxPlaytime=8',
    );
    await user.click(
      screen.getByRole('button', { name: 'フィルターをクリア' }),
    );
    await waitFor(() => {
      expect(screen.getByText('1人 ～ 10人+')).toBeVisible();
      expect(screen.getByText('1h ～ 20h+')).toBeVisible();
    });
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalledTimes(1));
    expect(onUrlUpdate.mock.calls[0]?.[0].queryString).toBe('');

    navigate('?minPlayer=2&maxPlayer=4&minPlaytime=2&maxPlaytime=6');
    await waitFor(() => expect(screen.getByText('2人 ～ 4人')).toBeVisible());
    await waitFor(() => expect(screen.getByText('2h ～ 6h')).toBeVisible());
  });
});

describe('FilterPanelのドラフトモード', () => {
  it('分類をドラフトに保持し、適用数へ数える', async () => {
    const user = userEvent.setup();
    render(
      <NuqsTestingAdapter hasMemory>
        <DraftCategoryFilters />
      </NuqsTestingAdapter>,
    );

    expect(screen.getByTestId('active-filter-count')).toHaveTextContent('0');
    await user.click(screen.getByRole('radio', { name: /^未プレイ\s*94件$/ }));
    expect(
      screen.getByRole('radio', { name: /^未プレイ\s*94件$/ }),
    ).toBeChecked();
    expect(screen.getByTestId('active-filter-count')).toHaveTextContent('1');
  });
});
