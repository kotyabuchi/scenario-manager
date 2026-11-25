import { expect, test } from '@playwright/test';

import { ScenariosPage } from '../pages/scenarios-page';

/**
 * シナリオの検索条件を実画面で確認する。
 * PC は左の常設パネル、狭い幅は「絞り込み」ボタンで開くシート。どちらも操作した時点で反映する。
 */
test.describe('シナリオの検索条件', () => {
  let scenariosPage: ScenariosPage;

  test.beforeEach(async ({ page }) => {
    scenariosPage = new ScenariosPage(page);
    await scenariosPage.goto();
  });

  test('検索入力と絞り込みを表示し、確定ボタンは置かない', async ({ page }) => {
    await expect(scenariosPage.searchInput).toBeVisible();
    await scenariosPage.openFilters();
    await expect(
      scenariosPage.filters.getByRole('region', { name: '条件' }),
    ).toBeVisible();
    await expect(
      scenariosPage.filters.getByRole('group', { name: 'システム' }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'この条件で検索' }),
    ).toHaveCount(0);
  });

  test('システムをチェックした時点でURLへ反映する', async ({ page }) => {
    await scenariosPage.openFilters();
    const firstSystem = scenariosPage.filters
      .getByRole('group', { name: 'システム' })
      .locator('[data-scope="checkbox"][data-part="root"]')
      .first();
    await firstSystem.click();
    await expect(page).toHaveURL(/systems=/);
    await firstSystem.click();
    await expect(page).not.toHaveURL(/systems=/);
  });

  test('入力したキーワードをクリアできる', async ({ page }) => {
    await scenariosPage.search('存在しないシナリオ_E2E_12345');
    await expect(page).toHaveURL(/q=/);

    await scenariosPage.openFilters();
    await scenariosPage.clearFiltersButton.click();
    await expect(page).not.toHaveURL(/q=/);
    await scenariosPage.closeFilters();
    await expect(scenariosPage.searchInput).toHaveValue('');
  });

  test('検索欄のタグ構文を左のチェックへ同期し、左で外すと構文から消す', async ({
    page,
  }) => {
    await scenariosPage.openFilters();
    const tag = await scenariosPage.getFirstTagFilter();
    await scenariosPage.closeFilters();

    await scenariosPage.search(`tags:${tag.name}`);
    await expect(page).toHaveURL(/tags=/);
    await scenariosPage.openFilters();
    const selectedTag = await scenariosPage.getFirstTagFilter();
    await expect(selectedTag.checkbox).toBeChecked();

    await selectedTag.root.click();
    await expect(page).not.toHaveURL(/tags=/);
    await scenariosPage.closeFilters();
    await expect(scenariosPage.searchInput).not.toHaveValue(/tags:/);
  });

  test('存在しないタグ名は0件と見つからないメッセージを表示する', async () => {
    const missingTag = '存在しないタグ_E2E_12345';
    await scenariosPage.search(`tags:${missingTag}`);

    await expect(scenariosPage.emptyMessage).toBeVisible();
    await expect(scenariosPage.resultCount).toHaveText('検索結果：0件');
    await expect(scenariosPage.listPane.getByRole('status')).toContainText(
      `タグ『${missingTag}』は見つかりません`,
    );
  });

  test('未ログインでお気に入りを選ぶとログインを促す', async ({ page }) => {
    await scenariosPage.openFilters();
    await scenariosPage.filters
      .locator('[data-scope="radio-group"][data-part="item"]')
      .filter({ hasText: 'お気に入り' })
      .click();

    const dialog = page.getByRole('dialog', { name: 'ログイン / 新規登録' });
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(
      'お気に入りやプレイ記録で絞り込むにはログインが必要です。',
    );
    await expect(page).not.toHaveURL(/(?:\?|&)is=fav(?:&|$)/);
    // 選択を取り消したので、本物のラジオ（読み上げに使われる）も「すべて」のまま。
    // ダイアログ（モーダル）が開いている間は他の部分が支援技術から隠れるため、閉じてから確かめる
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    const category = scenariosPage.filters.getByRole('radiogroup', {
      name: '分類',
    });
    await expect(
      category.getByRole('radio', { name: /^すべて/ }),
    ).toBeChecked();
    await expect(
      category.getByRole('radio', { name: 'お気に入り' }),
    ).not.toBeChecked();
  });
});
