import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import { describe, expect, it, vi } from 'vitest';

import { scenarios, systems, tags } from '../ScenarioListPanel/fixtures';
import { useSearchQueryText } from '../useSearchQueryText';
import { ScenarioCompactPane } from './ScenarioCompactPane';

import { useFilterDraft } from '@/components/blocks/FilterPanel';

const Pane = ({ selectedScenarioId }: { selectedScenarioId?: string }) => {
  const draftState = useFilterDraft();
  const searchQueryText = useSearchQueryText({
    committed: draftState.committed,
    systems,
    tags,
    commitWith: draftState.commitWith,
  });

  return (
    <ScenarioCompactPane
      systems={systems}
      tags={tags}
      draftState={draftState}
      searchQueryText={searchQueryText}
      scenarios={scenarios.slice(0, 3)}
      totalCount={12}
      backHref="/scenarios?systems=coc7"
      returnTo="/scenarios?systems=coc7"
      {...(selectedScenarioId ? { selectedScenarioId } : {})}
    />
  );
};

const setup = (searchParams = '', selectedScenarioId?: string) => {
  const onUrlUpdate = vi.fn();
  render(
    <NuqsTestingAdapter
      hasMemory
      searchParams={searchParams}
      onUrlUpdate={onUrlUpdate}
    >
      <Pane {...(selectedScenarioId ? { selectedScenarioId } : {})} />
    </NuqsTestingAdapter>,
  );
  return { user: userEvent.setup(), onUrlUpdate };
};

describe('ScenarioCompactPane', () => {
  it('検索条件付きの一覧へ戻るリンクと件数を表示する', () => {
    setup();
    expect(screen.getByRole('link', { name: '一覧に戻る' })).toHaveAttribute(
      'href',
      '/scenarios?systems=coc7',
    );
    expect(screen.getByRole('heading', { name: 'シナリオ' })).toBeVisible();
    expect(screen.getByText('12')).toBeVisible();
  });

  it('詳細を開いている行だけを aria-current にし、行リンクは条件と戻り先を引き継ぐ', () => {
    setup('', 'scenario-twilight');
    const selected = screen.getByRole('link', {
      name: /黄昏の街で、きみに問う/,
    });
    expect(selected).toHaveAttribute('aria-current', 'page');
    const other = screen.getByRole('link', { name: /海辺のあいまいな約束/ });
    expect(other).not.toHaveAttribute('aria-current');
    expect(other).toHaveAttribute(
      'href',
      `/scenarios/scenario-seaside?systems=coc7&returnTo=${encodeURIComponent('/scenarios?systems=coc7')}`,
    );
  });

  it('適用中の条件をチップで表示し、外すと確定条件から除く', async () => {
    const { user } = setup('?systems=coc7,emo&minPlayer=2&maxPlayer=4');
    const list = screen.getByRole('list', { name: '適用中の条件' });
    expect(within(list).getAllByRole('button')).toHaveLength(3);
    expect(
      screen.getByRole('button', { name: /^絞り込み\s*3件適用中$/ }),
    ).toBeVisible();

    await user.click(
      screen.getByRole('button', { name: '条件「クトゥルフ神話TRPG」を外す' }),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('button', {
          name: '条件「クトゥルフ神話TRPG」を外す',
        }),
      ).not.toBeInTheDocument(),
    );
    expect(
      screen.getByRole('button', { name: '条件「エモクロアTRPG」を外す' }),
    ).toBeVisible();
  });

  it('チップを外すと、次のチップへフォーカスが移る', async () => {
    const { user } = setup('?systems=coc7,emo&minPlayer=2&maxPlayer=4');
    await user.click(
      screen.getByRole('button', { name: '条件「クトゥルフ神話TRPG」を外す' }),
    );
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: '条件「エモクロアTRPG」を外す' }),
      ).toHaveFocus(),
    );
  });

  it('最後のチップを外すと、絞り込みボタンへフォーカスが移る', async () => {
    const { user } = setup('?systems=coc7');
    await user.click(
      screen.getByRole('button', { name: '条件「クトゥルフ神話TRPG」を外す' }),
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /^絞り込み/ })).toHaveFocus(),
    );
  });

  it('チップを外すと、検索欄も更新後の確定条件へ同期する', async () => {
    const { user, onUrlUpdate } = setup('?systems=coc7');
    const search = screen.getByRole('searchbox', { name: 'フリーワード検索' });
    await user.type(search, '海辺');
    await user.click(
      screen.getByRole('button', { name: '条件「クトゥルフ神話TRPG」を外す' }),
    );
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall?.[0] ?? {};
    expect(searchParams?.has('q')).toBe(false);
    await waitFor(() => expect(search).toHaveValue(''));
  });

  it('検索欄は Enter で確定し、適用中の条件を保つ', async () => {
    const { user, onUrlUpdate } = setup('?systems=coc7');
    const search = screen.getByRole('searchbox', { name: 'フリーワード検索' });
    await user.clear(search);
    await user.type(search, '海辺 system:クトゥルフ神話TRPG');
    expect(onUrlUpdate).not.toHaveBeenCalled();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall?.[0] ?? {};
    expect(searchParams?.get('q')).toBe('海辺');
    expect(searchParams?.get('systems')).toBe('coc7');
    expect(
      screen.getByRole('button', { name: '条件「クトゥルフ神話TRPG」を外す' }),
    ).toBeVisible();
  });

  it('検索構文で既存条件を置き換え、確定後は構文を表示する', async () => {
    const { user, onUrlUpdate } = setup('?systems=coc7&author=変更前');
    const search = screen.getByRole('searchbox', { name: 'フリーワード検索' });

    expect(search).toHaveValue('author:変更前 system:クトゥルフ神話TRPG');
    await user.clear(search);
    await user.type(search, 'tags:ホラー is:unplayed');
    await user.keyboard('{Enter}');

    await waitFor(() => expect(onUrlUpdate).toHaveBeenCalled());
    const { searchParams } = onUrlUpdate.mock.lastCall?.[0] ?? {};
    expect(searchParams?.get('tags')).toBe('horror');
    expect(searchParams?.get('is')).toBe('unplayed');
    expect(searchParams?.has('systems')).toBe(false);
    expect(searchParams?.has('author')).toBe(false);
    await waitFor(() => expect(search).toHaveValue('tags:ホラー is:unplayed'));
  });

  it('見つからない指定を検索欄の下で通知する', () => {
    setup('?unmatched=tags%3A存在しないタグ');
    expect(screen.getByRole('status')).toHaveTextContent(
      'タグ『存在しないタグ』は見つかりません',
    );
  });

  it('条件がなければチップの一覧を出さない', () => {
    setup();
    expect(
      screen.queryByRole('list', { name: '適用中の条件' }),
    ).not.toBeInTheDocument();
  });

  it('絞り込みボタンでパネルを開き、Escape で閉じてボタンへフォーカスを戻す', async () => {
    const { user } = setup();
    const trigger = screen.getByRole('button', { name: '絞り込み' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: '絞り込み' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(trigger).toHaveAttribute('aria-controls', dialog.id);
    expect(
      within(dialog).getByRole('button', { name: '12件を表示' }),
    ).toBeVisible();

    await user.keyboard('{Escape}');
    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('パネルで選んだ条件は適用するまで確定せず、閉じると破棄する', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: '絞り込み' }));
    const dialog = await screen.findByRole('dialog', { name: '絞り込み' });

    await user.click(
      within(dialog).getByRole('button', { name: 'クトゥルフ神話TRPG' }),
    );
    expect(
      within(dialog).getByRole('button', { name: 'この条件で表示' }),
    ).toBeVisible();
    expect(
      screen.queryByRole('list', { name: '適用中の条件' }),
    ).not.toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: '絞り込みを閉じる' }),
    );
    await user.click(screen.getByRole('button', { name: '絞り込み' }));
    const reopened = await screen.findByRole('dialog', { name: '絞り込み' });
    expect(
      within(reopened).getByRole('button', { name: 'クトゥルフ神話TRPG' }),
    ).toHaveAttribute('aria-pressed', 'false');
  });

  it('適用すると条件を確定してパネルを閉じる', async () => {
    const { user } = setup();
    const trigger = screen.getByRole('button', { name: '絞り込み' });
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: '絞り込み' });
    await user.click(
      within(dialog).getByRole('button', { name: 'エモクロアTRPG' }),
    );
    await user.click(
      within(dialog).getByRole('button', { name: 'この条件で表示' }),
    );

    await waitFor(() =>
      expect(trigger).toHaveAttribute('aria-expanded', 'false'),
    );
    expect(
      await screen.findByRole('button', {
        name: '条件「エモクロアTRPG」を外す',
      }),
    ).toBeVisible();
  });
});
