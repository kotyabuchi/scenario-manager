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
      .getByRole('checkbox')
      .first();
    await firstSystem.check();
    await expect(page).toHaveURL(/systems=/);
    await firstSystem.uncheck();
    await expect(page).not.toHaveURL(/systems=/);
  });

  test('入力したキーワードをクリアできる', async ({ page }) => {
    await scenariosPage.search('存在しないシナリオ_E2E_12345');
    await expect(page).toHaveURL(/q=/);

    await scenariosPage.openFilters();
    await scenariosPage.clearFiltersButton.click();
    await expect(page).not.toHaveURL(/q=/);
    await expect(scenariosPage.searchInput).toHaveValue('');
  });
});
