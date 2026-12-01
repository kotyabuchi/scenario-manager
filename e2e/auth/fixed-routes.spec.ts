import { expect, test } from '@playwright/test';

import { ImportPage } from '../pages/import-page';
import { ScenariosPage } from '../pages/scenarios-page';
import { SessionsPage } from '../pages/sessions-page';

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

test.describe('セッションの固定ルート', () => {
  test('セッション一覧から作成フォームを開ける', async ({ page, isMobile }) => {
    await page.goto('/sessions');
    if (isMobile) {
      // スマホは一覧やヘッダーに作成ボタンを置かず、右下のメニューから開く
      await page
        .getByRole('button', { name: 'メニューを開く' })
        .filter({ visible: true })
        .first()
        .click();
      await page.getByRole('button', { name: 'セッション募集' }).click();
    } else {
      // タブレット・PC はアプリのヘッダーに作成ボタンを置く
      await page
        .getByRole('link', { name: 'セッションを作成', exact: true })
        .filter({ visible: true })
        .click();
    }

    await expect(page).toHaveURL(/\/sessions\/new$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'セッションを作成',
        exact: true,
      }),
    ).toBeVisible();
  });

  test('セッション一覧から過去のセッションを開ける', async ({ page }) => {
    const sessions = new SessionsPage(page);
    await sessions.gotoPersonal('upcoming');
    await (await sessions.showHistoryLink()).click();

    await expect(page).toHaveURL(/\/sessions\/history$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'セッション履歴',
        exact: true,
      }),
    ).toBeVisible();
  });

  test('募集一覧から作成フォームを開ける', async ({ page }) => {
    await page.goto('/recruitments');
    await page
      .getByRole('link', { name: 'セッションを募集', exact: true })
      .filter({ visible: true })
      .click();

    await expect(page).toHaveURL(/\/sessions\/new$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'セッションを作成',
        exact: true,
      }),
    ).toBeVisible();
  });
});
