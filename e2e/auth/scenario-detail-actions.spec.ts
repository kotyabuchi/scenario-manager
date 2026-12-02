import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { isNil } from 'ramda';

import { ScenarioDetailPage } from '../pages/scenario-detail-page';
import { ScenariosPage } from '../pages/scenarios-page';

import type { BrowserContext } from '@playwright/test';

/**
 * シナリオ詳細の認証済みアクションのE2Eテスト
 */
test.describe('シナリオ詳細 認証済みアクション', () => {
  let playedState:
    | {
        url: string;
        initialPressed: 'true' | 'false';
        storageState: Awaited<ReturnType<BrowserContext['storageState']>>;
      }
    | undefined;

  test.beforeEach(async ({ page }) => {
    // シナリオ一覧から最初のカードをクリックして詳細に遷移
    const scenariosPage = new ScenariosPage(page);
    await scenariosPage.goto();
    await scenariosPage.clickScenarioCard(0);
    await page.waitForURL(/\/scenarios\/01[A-Za-z0-9]{24}/);
  });

  test.afterAll(async ({ browser }) => {
    if (isNil(playedState)) return;
    const { url, initialPressed, storageState } = playedState;
    playedState = undefined;
    const page = await browser.newPage({ storageState });
    try {
      await page.goto(url);
      const { playedToggle } = new ScenarioDetailPage(page);
      await expect(playedToggle).toHaveAttribute(
        'aria-pressed',
        /^(true|false)$/,
      );
      const currentPressed = await playedToggle.getAttribute('aria-pressed');
      if (currentPressed !== initialPressed) {
        await playedToggle.click();
        await expect(playedToggle).toHaveAttribute('aria-busy', 'false');
        await page.reload();
      }
      await expect(playedToggle).toHaveAttribute(
        'aria-pressed',
        initialPressed,
      );
    } finally {
      await page.close();
    }
  });

  test('お気に入りボタンが表示される', async ({ page }) => {
    const detail = new ScenarioDetailPage(page);
    const favoriteButton = detail.article.getByRole('button', {
      name: 'お気に入り',
      exact: true,
    });
    await expect(favoriteButton).toBeVisible();
    await expect(favoriteButton).toBeEnabled();
  });

  test('現在のシナリオでセッションを作成できる導線がある', async ({ page }) => {
    const scenarioId = new URL(page.url()).pathname.split('/').at(-1);
    expect(scenarioId).toMatch(/^01[A-Za-z0-9]{24}$/);
    const { createSessionLink } = new ScenarioDetailPage(page);
    await expect(createSessionLink).toHaveAttribute(
      'href',
      `/sessions/new?scenarioId=${scenarioId}`,
    );
  });

  test('プレイ済みを切り替えるとログインユーザーの押下状態が保存される', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, '同じ認証ユーザーでの同時更新を避けるためPCで検証する');
    const { playedToggle } = new ScenarioDetailPage(page);
    const initialPressed = await playedToggle.getAttribute('aria-pressed');
    if (initialPressed !== 'true' && initialPressed !== 'false') {
      throw new Error('プレイ済みボタンの初期状態を取得できません');
    }
    playedState = {
      url: page.url(),
      initialPressed,
      storageState: await page.context().storageState(),
    };

    const updatedPressed = initialPressed === 'true' ? 'false' : 'true';
    await playedToggle.click();
    await expect(playedToggle).toHaveAttribute('aria-pressed', updatedPressed);
    await expect(playedToggle).toHaveAttribute('aria-busy', 'false');
    await page.reload();
    await expect(playedToggle).toHaveAttribute('aria-pressed', updatedPressed);
  });

  test.describe('PCのクイック操作', () => {
    test.skip(({ isMobile }) => isMobile, 'クイック操作はPCで表示される');

    test('FABメニューボタンが表示される', async ({ page }) => {
      const fabButton = page.getByRole('button', {
        name: 'メニューを開く',
        exact: true,
      });
      await expect(fabButton).toBeVisible();
    });

    test('FABメニューを開くとクイック操作が表示される', async ({ page }) => {
      const fabButton = page.getByRole('button', {
        name: 'メニューを開く',
        exact: true,
      });
      // 開発時に画面右下の Agentation と重なっても操作できるようにする。
      await fabButton.dispatchEvent('click');
      const actions = page.getByRole('region', {
        name: 'クイック操作',
        exact: true,
      });
      for (const name of ['セッション募集', 'シナリオ検索', 'シェア']) {
        await expect(
          actions.getByRole('button', { name, exact: true }),
        ).toBeVisible();
      }
    });

    test('EscapeでFABメニューが閉じる', async ({ page }) => {
      const fabButton = page.getByRole('button', {
        name: 'メニューを開く',
        exact: true,
      });
      await fabButton.dispatchEvent('click');
      const actions = page.getByRole('region', {
        name: 'クイック操作',
        exact: true,
      });
      await expect(actions).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(actions).toBeHidden();
    });
  });

  test('アクセシビリティ違反がない', async ({ page }) => {
    // 読み込み中のスケルトンではなく、表示し終えた詳細を検査する
    await expect(page.getByRole('status', { name: /読み込み中/ })).toHaveCount(
      0,
    );
    const results = await new AxeBuilder({ page })
      .include('header')
      .include('main')
      .disableRules(['color-contrast'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
