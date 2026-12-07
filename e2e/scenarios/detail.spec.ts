import { expect, test } from '@playwright/test';
import { isNil } from 'ramda';

import { ScenarioDetailPage } from '../pages/scenario-detail-page';
import { ScenariosPage } from '../pages/scenarios-page';

/**
 * シナリオ詳細ページのE2Eテスト
 */
test.describe('シナリオ詳細', () => {
  let scenariosPage: ScenariosPage;
  let detailPage: ScenarioDetailPage;

  test.beforeEach(async ({ page }, testInfo) => {
    if (testInfo.project.name !== 'mobile-chrome') {
      await page.setViewportSize({ width: 1360, height: 900 });
    }
    scenariosPage = new ScenariosPage(page);
    detailPage = new ScenarioDetailPage(page);
    await scenariosPage.goto();
    await scenariosPage.clickScenarioCard(0);
  });

  test(
    '一覧からシナリオ詳細に遷移して情報が表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:open-detail',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      await expect(page).toHaveURL(/\/scenarios\/[A-Za-z0-9]+(?:\?.*)?$/);
      await expect(detailPage.title).toBeVisible();
    },
  );

  test(
    'シナリオの基本情報が表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:basic-info',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.title).not.toBeEmpty();
      await expect(detailPage.basicInfoHeading).toBeVisible();
      await expect(detailPage.playerCount).toBeVisible();
      const { legacyContextFromEnvironment } = await import(
        '../fixtures/legacyContext'
      );
      const ownerTag = legacyContextFromEnvironment()?.context.ownerTag;
      if (ownerTag) {
        await expect(detailPage.title).toHaveText(
          new RegExp(`^legacy-${ownerTag} scenario \\d{2}$`),
        );
      }
      await expect(detailPage.playerCount).toHaveText(
        ownerTag ? '1〜4人' : /\d+人/,
      );
    },
  );

  test(
    'プレイ時間が表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:play-time',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.playTime).toBeVisible();
      const { legacyContextFromEnvironment } = await import(
        '../fixtures/legacyContext'
      );
      const ownerTag = legacyContextFromEnvironment()?.context.ownerTag;
      if (ownerTag) {
        await expect(detailPage.title).toHaveText(
          new RegExp(`^legacy-${ownerTag} scenario \\d{2}$`),
        );
      }
      await expect(detailPage.playTime).toHaveText(
        ownerTag ? '2〜4時間' : /\d+.*(?:時間|分)/,
      );
    },
  );

  test(
    '関連セッションセクションが表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:related-sessions',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.sessionHeading).toBeVisible();
    },
  );

  test(
    'プレイ動画セクションが表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:videos',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.videoHeading).toBeVisible();
    },
  );

  test(
    'レビューセクションが表示される',
    {
      tag: [
        '@case:legacy-scenario-detail-read',
        '@variant:reviews',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.reviewHeading).toBeVisible();
    },
  );

  test('配布URLがあるときに基本情報に出典名を表示する', async () => {
    await expect(detailPage.basicInfoHeading).toBeVisible();
    const distribution = detailPage.article
      .getByRole('region', { name: '基本情報', exact: true })
      .getByRole('term')
      .filter({ hasText: /^配布$/ });
    const externalLink = detailPage.article.getByRole('link', {
      name: '配布ページを開く',
      exact: true,
    });
    if ((await externalLink.count()) === 0) {
      await expect(distribution).toHaveCount(0);
      return;
    }

    const href = await externalLink.getAttribute('href');
    if (isNil(href)) throw new Error('配布ページのURLがありません');
    const { hostname } = new URL(href);
    let source = '外部サイト';
    if (hostname === 'booth.pm' || hostname.endsWith('.booth.pm')) {
      source = 'BOOTH';
    } else if (hostname === 'talto.cc') {
      source = 'TALTO';
    }
    const sourceLink = distribution
      .locator('..')
      .getByRole('link', { name: `${source}（別タブで開く）`, exact: true });
    await expect(sourceLink).toHaveText(source);
    await expect(sourceLink).toHaveAttribute('href', href);
  });

  test('1440pxの2ペインでは右列に目次と次回の開催を表示する', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-chrome', 'PCの2ペイン表示');
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(scenariosPage.listPane).toBeVisible();
    const aside = detailPage.pane;
    const toc = aside.getByRole('navigation', { name: '目次', exact: true });
    await expect(toc).toBeVisible();
    await expect(detailPage.tocTrigger).toBeHidden();
    await expect(
      toc.getByRole('link', { name: '基本情報', exact: true }),
    ).toHaveAttribute('href', '#info');
    const overviewLink = toc.getByRole('link', { name: '概要', exact: true });
    if (await detailPage.overviewHeading.isVisible()) {
      await expect(overviewLink).toHaveAttribute('href', '#overview');
    } else {
      await expect(overviewLink).toHaveCount(0);
    }

    const upcomingSession = detailPage.article
      .getByRole('region', { name: '関連セッション', exact: true })
      .getByRole('link', { name: /開催予定/ })
      .first();
    if (await upcomingSession.isVisible()) {
      await expect(detailPage.nextSessionHeading).toBeVisible();
      const nextSession = aside.getByRole('region', {
        name: '次回の開催',
        exact: true,
      });
      const href = await upcomingSession.getAttribute('href');
      if (isNil(href)) throw new Error('開催予定のセッションのURLがありません');
      await expect(nextSession.getByRole('link')).toHaveAttribute('href', href);
    } else {
      await expect(detailPage.nextSessionHeading).toHaveCount(0);
    }
  });

  test('1360pxの2ペインとスマホでは目次ボタンから開く', async ({ page }) => {
    await expect(detailPage.toc).toHaveCount(0);
    await expect(detailPage.nextSessionHeading).toBeHidden();
    await detailPage.tocTrigger.click();
    const dialog = page.getByRole('dialog', { name: '目次', exact: true });
    await expect(dialog).toBeVisible();
    const reviewLink = dialog
      .getByRole('navigation', { name: '目次', exact: true })
      .getByRole('link', { name: 'レビュー', exact: true });
    await expect(reviewLink).toHaveAttribute('href', '#reviews');
    await dialog
      .getByRole('button', { name: '目次を閉じる', exact: true })
      .click();
    await expect(dialog).toBeHidden();
  });
});
