import { expect, test } from '@playwright/test';

import { ScenariosPage } from '../pages/scenarios-page';

/**
 * シナリオ検索機能のE2Eテスト
 * 基本検索、URL同期、結果一覧の回帰を確認する。
 */
test.describe('シナリオ検索', () => {
  let scenariosPage: ScenariosPage;

  test.beforeEach(async ({ page }) => {
    scenariosPage = new ScenariosPage(page);
    await scenariosPage.goto();
  });

  test('シナリオ一覧ページが表示される', async ({ page }) => {
    await expect(page).toHaveTitle(/シナリオ検索/);
  });

  test('シナリオカードの詳細リンクとお気に入りボタンが表示される', async ({
    page,
  }) => {
    const scenarioLink = scenariosPage.scenarioCards.first();
    await expect(scenarioLink).toBeVisible();
    const name = (await scenarioLink.innerText()).trim();
    const favorite = page
      .getByRole('button', { name: `「${name}」をお気に入り`, exact: true })
      .first();
    await expect(favorite).toBeVisible();
  });

  test('検索結果の件数が表示される', async () => {
    await expect(scenariosPage.resultCount).toBeVisible();
  });

  test(
    'シナリオ名で検索できる',
    {
      tag: [
        '@case:legacy-scenario-name-search',
        '@variant:default',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      await expect(scenariosPage.searchInput).toBeVisible();
      // 一覧から実在する名前を選び、検索前の一覧には複数の項目があることを確認する。
      await expect(scenariosPage.scenarioCards.nth(1)).toBeVisible();
      const card = scenariosPage.scenarioCards.first();
      const searchKeyword = (await card.innerText()).trim();
      const scenarioId = await card.getAttribute('data-scenario-id');
      expect(searchKeyword).not.toBe('');
      expect(scenarioId).toMatch(/^01[0-9A-HJKMNP-TV-Z]{24}$/);

      const origin = new URL(page.url()).origin;
      const [response] = await Promise.all([
        page.waitForResponse((response) => {
          const url = new URL(response.url());
          return (
            url.origin === origin &&
            url.pathname === '/api/scenarios/search' &&
            response.request().method() === 'GET' &&
            url.searchParams.get('q') === searchKeyword &&
            url.searchParams.get('offset') === '0'
          );
        }),
        scenariosPage.search(searchKeyword),
      ]);
      expect(response.ok()).toBe(true);
      const searchResult: unknown = await response.json();
      expect(searchResult).toMatchObject({
        totalCount: 1,
        scenarios: [{ scenarioId, name: searchKeyword }],
      });
      await expect(page).toHaveURL(
        (url) =>
          url.pathname === '/scenarios' &&
          url.searchParams.get('q') === searchKeyword,
      );

      // 検索前のカードが残っているだけなら、検索結果の件数が一致しない。
      await expect(scenariosPage.scenarioCards).toHaveCount(1);
      await expect(card).toBeVisible();
      await expect(card).toHaveText(searchKeyword);
      await expect(card).toHaveAttribute('data-scenario-id', scenarioId ?? '');
    },
  );

  test('検索結果が0件の場合、空メッセージが表示される', async () => {
    await scenariosPage.search('存在しないシナリオ_E2E_12345');
    await expect(scenariosPage.emptyMessage).toBeVisible();
  });

  test('シナリオカードをクリックすると詳細ページに遷移する', async ({
    page,
  }) => {
    await scenariosPage.clickScenarioCard(0);
    await expect(page).toHaveURL(/\/scenarios\/[A-Za-z0-9]+(?:\?.*)?$/);
  });

  test('ソートを変更するとURLに反映される', async ({ page }) => {
    await scenariosPage.selectSort('古い順');
    await expect(page).toHaveURL(/sort=oldest/);
  });

  test('もっと見るボタンで追加のシナリオが読み込まれる', async () => {
    // カードの初期表示を待つ
    await scenariosPage.scenarioCards.first().waitFor({ state: 'visible' });

    // 20件以下の環境では追加読込の検証に必要なデータがない。
    const isVisible = await scenariosPage.loadMoreButton.isVisible();
    test.skip(!isVisible, '検索結果が20件以下のため追加読込を検証できない');

    const initialCount = await scenariosPage.getCardCount();
    await scenariosPage.loadMoreButton.click();

    // APIレスポンス後にカード数が増えることを確認
    await expect(scenariosPage.scenarioCards).not.toHaveCount(initialCount);
  });
});

test.describe('URLパラメータの復元', () => {
  test('ソートパラメータが復元される', async ({ page }) => {
    const scenariosPage = new ScenariosPage(page);
    await scenariosPage.goto('?sort=oldest');
    await expect(scenariosPage.sortTrigger).toContainText('古い順');
  });

  test('検索キーワードが復元される', async ({ page }) => {
    const scenariosPage = new ScenariosPage(page);
    await scenariosPage.goto('?q=テスト');
    await expect(scenariosPage.searchInput).toHaveValue('テスト ');
  });
});
