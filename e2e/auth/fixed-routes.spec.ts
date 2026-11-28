import { expect, test } from '@playwright/test';

import { ImportPage } from '../pages/import-page';
import { ScenariosPage } from '../pages/scenarios-page';

test.describe('シナリオの固定ルート', () => {
  test('シナリオ一覧の登録ダイアログから手動入力ページを開ける', async ({
    page,
  }) => {
    // 空の検索結果で一覧の登録ボタンを表示する。
    await page.route(
      (url) => url.pathname === '/api/scenarios/search',
      (route) => route.fulfill({ json: { scenarios: [], totalCount: 0 } }),
    );
    const scenarios = new ScenariosPage(page);
    await scenarios.goto();
    await scenarios.listPane
      .getByRole('button', { name: 'シナリオを登録する', exact: true })
      .filter({ visible: true })
      .click();

    await page
      .getByRole('dialog', { name: 'シナリオを登録', exact: true })
      .getByRole('link', { name: '手動で入力', exact: true })
      .click();
    await expect(page).toHaveURL(/\/scenarios\/new$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'シナリオを登録',
        exact: true,
      }),
    ).toBeVisible();
  });

  test('インポートページから手動入力ページを開ける', async ({ page }) => {
    const importPage = new ImportPage(page);
    await importPage.goto();
    await page
      .getByRole('link', { name: '手動で入力する場合はこちら', exact: true })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL(/\/scenarios\/new$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'シナリオを登録',
        exact: true,
      }),
    ).toBeVisible();
  });
});
