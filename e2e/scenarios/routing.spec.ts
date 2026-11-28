import { expect, test } from '@playwright/test';

import { ScenarioDetailPage } from '../pages/scenario-detail-page';
import { ScenariosPage } from '../pages/scenarios-page';

import type { Page } from '@playwright/test';

const observeDetailSlide = () => {
  document.addEventListener('animationstart', (event) => {
    const pane = event.target;
    if (
      pane instanceof HTMLElement &&
      pane.matches('section[aria-label="シナリオ詳細"]') &&
      event.animationName === 'slideInFromRight'
    ) {
      pane.dataset.slideStarted = 'true';
    }
  });
};

const countScenarioSearchRequests = (page: Page) => {
  let count = 0;
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/scenarios/search') {
      count += 1;
    }
  });
  return () => count;
};

const compactBackLink = (list: ScenariosPage) =>
  list.listPane.getByRole('link', { name: '一覧に戻る', exact: true });

test.describe('シナリオ一覧と詳細のルーティング', () => {
  test.beforeEach(async ({ browserName }, testInfo) => {
    test.skip(
      browserName !== 'chromium' || testInfo.project.name === 'mobile-chrome',
      'ビューポート幅を明示したPC検証',
    );
  });

  test('一覧単独表示では絞り込みとカード一覧がそれぞれスクロールし、続きのある端をぼかす', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1319, height: 954 });
    const list = new ScenariosPage(page);
    await list.goto();
    await expect(list.scenarioCards.first()).toBeVisible();

    // 一覧の領域そのものはスクロールせず、ページ全体もはみ出さない
    await expect(list.listPane).toHaveCSS('overflow-y', 'visible');
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        ),
      )
      .toBeLessThanOrEqual(1);
    await expect(list.filterScrollArea).toHaveCSS('overflow-y', 'auto');
    await expect(list.cardScrollArea).toHaveCSS('overflow-y', 'auto');

    // カード一覧: 先頭では下端だけ、途中では上下、末尾では上端だけをぼかす
    const cards = list.cardScrollArea;
    await expect(cards).toHaveAttribute('data-can-scroll-up', 'false');
    await expect(cards).toHaveAttribute('data-can-scroll-down', 'true');
    await expect(cards).not.toHaveCSS('mask-image', 'none');

    await cards.evaluate((element) => {
      element.scrollTop = (element.scrollHeight - element.clientHeight) / 2;
    });
    await expect(cards).toHaveAttribute('data-can-scroll-up', 'true');
    await expect(cards).toHaveAttribute('data-can-scroll-down', 'true');

    await cards.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(cards).toHaveAttribute('data-can-scroll-up', 'true');
    await expect(cards).toHaveAttribute('data-can-scroll-down', 'false');

    // 絞り込みはカード一覧と独立してスクロールする（カード一覧を動かしても先頭のまま）
    await expect(list.filterScrollArea).toHaveJSProperty('scrollTop', 0);

    // 中身が収まる高さではぼかさない
    await page.setViewportSize({ width: 1319, height: 4000 });
    await expect(cards).toHaveAttribute('data-can-scroll-up', 'false');
    await expect(cards).toHaveAttribute('data-can-scroll-down', 'false');
    await expect(cards).toHaveCSS('mask-image', 'none');
  });

  test('広い画面では左にコンパクトな一覧、右に詳細の2ペインで開き、閉じると一覧へ戻る', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await page.addInitScript(observeDetailSlide);
    await list.goto();
    await list.clickScenarioCard();

    await expect(list.listPane).toBeVisible();
    await expect(detail.pane).toBeVisible();
    await expect(detail.pane).toHaveAttribute('data-slide-started', 'true');
    await expect(detail.title).toBeFocused();
    await expect(detail.toc).toHaveCount(0);
    await expect(detail.tocTrigger).toBeVisible();
    await expect(detail.pane).toHaveCSS('animation-name', 'slideInFromRight');
    await expect(detail.pane).toHaveCSS('animation-duration', '0.5s');
    await expect(detail.pane).toHaveCSS(
      'animation-timing-function',
      'cubic-bezier(0.645, 0.045, 0.355, 1)',
    );

    const listBox = await list.listPane.boundingBox();
    const detailBox = await detail.pane.boundingBox();
    expect(listBox).not.toBeNull();
    expect(detailBox).not.toBeNull();
    if (listBox && detailBox) {
      expect(listBox.x + listBox.width).toBeLessThan(detailBox.x);
      // 左ペインは 280〜330px のコンパクトな行一覧、残りを詳細に充てる
      expect(listBox.width).toBeGreaterThanOrEqual(280);
      expect(listBox.width).toBeLessThanOrEqual(330);
      expect(detailBox.width).toBeGreaterThan(listBox.width);
    }
    await expect(compactBackLink(list)).toBeVisible();
    await expect(
      list.listPane.getByRole('button', { name: '絞り込み', exact: true }),
    ).toBeVisible();
    await expect(list.listPane.locator('a[aria-current="page"]')).toHaveCount(
      1,
    );

    // 各ペインは独立してスクロールでき、ページ全体ははみ出さない。
    await expect(page.locator('footer')).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        ),
      )
      .toBeLessThanOrEqual(1);
    await expect(list.compactScrollArea).toHaveCSS('overflow-y', 'auto');
    await expect(detail.scrollArea).toHaveCSS('overflow-y', 'auto');
    // 左の行一覧は続きがあるので下端をぼかす
    await expect(list.compactScrollArea).toHaveAttribute(
      'data-can-scroll-down',
      'true',
    );
    await expect(list.compactScrollArea).not.toHaveCSS('mask-image', 'none');
    await list.compactScrollArea.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
    });
    await expect(list.compactScrollArea).toHaveAttribute(
      'data-can-scroll-up',
      'true',
    );
    await expect(list.compactScrollArea).toHaveAttribute(
      'data-can-scroll-down',
      'false',
    );

    await compactBackLink(list).click();
    await expect(page).toHaveURL(/\/scenarios(?:\?.*)?$/);
    await expect(list.listPane).toBeVisible();
    await expect(detail.pane).not.toBeVisible();
  });

  // OS の低モーション設定でもアニメーションは止めない（グローバル方針）
  test('動きを抑える設定でも詳細ペインをスライドさせる', async ({ page }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto();
    await list.clickScenarioCard();

    await expect(detail.pane).toBeVisible();
    await expect(detail.pane).not.toHaveCSS('animation-name', 'none');
  });

  test('狭い画面では詳細を単独表示し、戻ると一覧を表示する', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto();
    await list.clickScenarioCard();

    await expect(detail.pane).toBeVisible();
    await expect(list.listPane).not.toBeVisible();
    await expect(detail.tocTrigger).toBeVisible();
    await detail.tocTrigger.click();
    await expect(detail.toc).toBeVisible();

    await page.keyboard.press('Escape');

    await page.goBack();
    await expect(page).toHaveURL(/\/scenarios(?:\?.*)?$/);
    await expect(list.listPane).toBeVisible();
  });

  test('一覧のコンテナ幅1072pxを境に切り替わり、サイドメニューのホバー展開ではペイン幅が変わらない', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto();
    const sideMenu = page.getByRole('complementary', {
      name: 'メインナビゲーション',
    });
    // 開閉トグルは廃止し、ホバー・キーボードフォーカスで展開する
    await expect(
      sideMenu.getByRole('button', { name: /サイドメニュー/ }),
    ).toHaveCount(0);
    expect((await sideMenu.boundingBox())?.width).toBe(68);

    await list.clickScenarioCard();

    await expect(list.listPane).toBeVisible();
    await expect(detail.pane).toBeVisible();
    // CSS の幅を使い、スライド中の座標変換による誤差を境界幅の計算に入れない。
    const leftWidth = await list.listPane.evaluate((pane) =>
      Number.parseFloat(getComputedStyle(pane).width),
    );
    const rightWidth = await detail.pane.evaluate((pane) =>
      Number.parseFloat(getComputedStyle(pane).width),
    );
    await expect
      .poll(() =>
        page.evaluate(
          () => document.documentElement.scrollHeight - window.innerHeight,
        ),
      )
      .toBeLessThanOrEqual(1);

    // ホバーで展開したパネルはメイン領域の上に重なり、列の幅・ペイン幅は変わらない
    const panel = sideMenu.locator(':scope > div').first();
    await sideMenu.getByRole('link', { name: 'ホーム' }).hover();
    await expect.poll(async () => (await panel.boundingBox())?.width).toBe(240);
    expect((await sideMenu.boundingBox())?.width).toBe(68);
    // スライド中の座標を幅に換算するときのサブピクセル誤差を許容する。
    expect((await list.listPane.boundingBox())?.width).toBeCloseTo(leftWidth);
    expect((await detail.pane.boundingBox())?.width).toBeCloseTo(rightWidth);
    await page.mouse.move(1300, 450);
    await expect.poll(async () => (await panel.boundingBox())?.width).toBe(68);

    // アプリ外枠の余白とSideMenuを除いたグリッドの幅を基準にする。
    const gridWidth = await detail.pane
      .locator('..')
      .evaluate((grid) => Number.parseFloat(getComputedStyle(grid).width));
    const twoPaneBreakpoint = Math.ceil(1360 - gridWidth + 1072);
    await page.setViewportSize({ width: twoPaneBreakpoint, height: 900 });
    await expect(list.listPane).toBeVisible();
    await page.setViewportSize({ width: twoPaneBreakpoint - 1, height: 900 });
    await expect(list.listPane).not.toBeVisible();
    await expect(detail.title).toBeVisible();
  });

  test('サイドメニューはキーボードフォーカスで展開し、閉じた列ではアイコンだけでリンク名を保つ', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    await list.goto();
    const sideMenu = page.getByRole('complementary', {
      name: 'メインナビゲーション',
    });
    const panel = sideMenu.locator(':scope > div').first();
    const scenarioLink = sideMenu.getByRole('link', { name: 'シナリオ' });
    await expect(scenarioLink).toHaveAttribute('aria-current', 'page');
    await expect(panel).toHaveCSS('box-shadow', 'none');

    await scenarioLink.focus();
    await page.keyboard.press('Tab');
    await expect(sideMenu.getByRole('link', { name: '募集' })).toBeFocused();
    await expect.poll(async () => (await panel.boundingBox())?.width).toBe(240);
  });

  test('広い画面の直URLとリロードではスライドやフォーカス移動なしで2ペインを表示する', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    const selectedRow = list.listPane.locator('a[aria-current="page"]');
    await page.addInitScript(observeDetailSlide);
    await list.goto();
    const href = await list.scenarioCards.first().getAttribute('href');
    expect(href).toMatch(/^\/scenarios\/01[A-Za-z0-9]{24}/);

    await page.goto(href ?? '');
    await expect(list.listPane).toBeVisible();
    await expect(detail.pane).toBeVisible();
    await expect(selectedRow).toHaveCount(1);
    await expect(selectedRow).toBeVisible();
    await expect(detail.tocTrigger).toBeVisible();
    await expect(detail.pane).toHaveCSS('animation-name', 'none');
    await expect(detail.pane).not.toHaveAttribute('data-slide-started', 'true');
    await expect(detail.title).toBeVisible();
    await expect(detail.title).not.toBeFocused();

    await page.reload();
    await expect(list.listPane).toBeVisible();
    await expect(detail.pane).toBeVisible();
    await expect(selectedRow).toHaveCount(1);
    await expect(selectedRow).toBeVisible();
    await expect(detail.tocTrigger).toBeVisible();
    await expect(detail.pane).toHaveCSS('animation-name', 'none');
    await expect(detail.pane).not.toHaveAttribute('data-slide-started', 'true');
    await expect(detail.title).toBeVisible();
    await expect(detail.title).not.toBeFocused();
  });

  test('左の一覧から別の詳細へ移っても検索APIを呼び直さない', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    const getSearchRequestCount = countScenarioSearchRequests(page);
    await list.goto();
    const nextTitle = await list.scenarioCards
      .nth(1)
      .getByRole('heading', { level: 2 })
      .innerText();
    await list.clickScenarioCard();
    await expect(detail.title).toBeFocused();
    await expect(list.scenarioCards.first()).toHaveAttribute(
      'aria-current',
      'page',
    );

    const nextRow = list.scenarioCards.nth(1);
    const nextHref = await nextRow.getAttribute('href');
    expect(nextHref).toMatch(/^\/scenarios\/01[A-Za-z0-9]{24}/);
    const searchRequestsBefore = getSearchRequestCount();
    expect(searchRequestsBefore).toBeGreaterThan(0);

    await nextRow.click();
    await expect(page).toHaveURL(new URL(nextHref ?? '', page.url()).href);
    await expect(nextRow).toHaveAttribute('aria-current', 'page');
    await expect(detail.title).toHaveText(nextTitle);
    expect(getSearchRequestCount()).toBe(searchRequestsBefore);
  });

  test('幅900pxで詳細を直接開くと検索APIを呼ばない', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto();
    const href = await list.scenarioCards.first().getAttribute('href');
    expect(href).toMatch(/^\/scenarios\/01[A-Za-z0-9]{24}/);

    const getSearchRequestCount = countScenarioSearchRequests(page);
    await page.goto(href ?? '');
    await expect(detail.title).toBeVisible();
    await expect(list.listPane).not.toBeVisible();
    // 目次を開き、詳細のクライアント側の処理が動いた後に確認する。
    await detail.tocTrigger.click();
    await expect(detail.toc).toBeVisible();
    expect(getSearchRequestCount()).toBe(0);
  });

  test('左の一覧に戻るリンクは検索条件を保つ', async ({ page }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto('?sort=oldest');
    await list.clickScenarioCard();
    await expect(page).toHaveURL(
      /\/scenarios\/01[A-Za-z0-9]{24}\?sort=oldest$/,
    );
    await expect(detail.pane).toBeVisible();
    await expect(detail.title).toBeFocused();
    const backLink = compactBackLink(list);
    await expect(backLink).toHaveAttribute('href', '/scenarios?sort=oldest');
    await backLink.click();
    await expect(page).toHaveURL(/\/scenarios\?sort=oldest$/);
    await expect(list.sortTrigger).toContainText('古い順');
  });

  test('ブラウザの戻る・進むで検索条件と2ペイン表示を復元する', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });
    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto('?sort=oldest');
    await expect(list.sortTrigger).toContainText('古い順');
    await list.clickScenarioCard();
    await expect(detail.pane).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/scenarios\?sort=oldest$/);
    await expect(list.sortTrigger).toContainText('古い順');

    await page.goForward();
    await expect(detail.pane).toBeVisible();
    await expect(list.listPane).toBeVisible();
  });

  test('閉じた後も検索、追加読込、スクロール、発火元フォーカスを保持する', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 1360, height: 900 });

    // 既存の実データ1件をもとに一覧APIだけ40件へ拡張し、データ量に依存せず
    // 追加読込と一覧ペイン内スクロールの復元を検証する。
    const response = await request.get(
      '/api/scenarios/search?limit=1&offset=0',
    );
    expect(response.ok()).toBeTruthy();
    const result = (await response.json()) as {
      scenarios: { scenarioId: string }[];
    };
    test.skip(result.scenarios.length === 0, '検証用シナリオが存在しない');
    const source = result.scenarios[0];
    if (!source) return;

    const scenarios = Array.from({ length: 40 }, (_, index) => ({
      ...source,
      scenarioId:
        index === 5
          ? source.scenarioId
          : `01${String(index).padStart(24, '0')}`,
    }));
    await page.route('**/api/scenarios/search?**', async (route) => {
      const offset = Number(
        new URL(route.request().url()).searchParams.get('offset') ?? 0,
      );
      await route.fulfill({
        json: {
          scenarios: scenarios.slice(offset, offset + 20),
          totalCount: 40,
        },
      });
    });

    const list = new ScenariosPage(page);
    const detail = new ScenarioDetailPage(page);
    await list.goto();
    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes('/api/scenarios/search') &&
          new URL(response.url()).searchParams.get('q') === '状態保持テスト',
      ),
      list.search('状態保持テスト'),
    ]);
    await expect(page).toHaveURL(/q=/);
    await expect(list.scenarioCards).toHaveCount(20);
    await Promise.all([
      page.waitForResponse(
        (response) =>
          response.url().includes('/api/scenarios/search') &&
          new URL(response.url()).searchParams.get('sort') === 'oldest',
      ),
      list.selectSort('古い順'),
    ]);
    await expect(page).toHaveURL(/sort=oldest/);
    await expect(list.scenarioCards).toHaveCount(20);
    const listUrl = page.url();

    await list.loadMoreButton.click();
    await expect(list.scenarioCards).toHaveCount(40);
    const sourceCard = list.scenarioCards.nth(5);
    await sourceCard.scrollIntoViewIfNeeded();
    const scrollTop = await list.cardScrollArea.evaluate(
      (element) => element.scrollTop,
    );
    expect(scrollTop).toBeGreaterThan(0);

    await sourceCard.click();
    await expect(detail.title).toBeFocused();
    // 詳細表示中の左ペインはコンパクトな行一覧になり、開いた行を選択中として見える位置に出す
    await expect(list.scenarioCards).toHaveCount(40);
    await expect(sourceCard).toHaveAttribute('aria-current', 'page');
    await expect(sourceCard).toBeInViewport();
    await compactBackLink(list).click();
    await expect(page).toHaveURL(listUrl);
    await expect(list.scenarioCards).toHaveCount(40);
    await expect
      .poll(async () =>
        list.cardScrollArea.evaluate(
          (element, expectedScrollTop) =>
            Math.abs(element.scrollTop - expectedScrollTop),
          scrollTop,
        ),
      )
      .toBeLessThan(5);
    await expect(sourceCard).toBeFocused();
  });
});
