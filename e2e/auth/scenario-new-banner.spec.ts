import { expect, test } from '@playwright/test';

/**
 * シナリオ新規登録フォーム - インポート誘導バナー E2Eテスト
 *
 * 配布URLフィールドにBOOTH/TALTO URLが入力されたとき、
 * インポートページへの誘導バナーが表示されることを検証する。
 */
test.describe('シナリオ新規登録 - インポート誘導バナー', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/scenarios/new');
    await page.waitForLoadState('domcontentloaded');
  });

  test(
    'BOOTH URLを入力するとインポート誘導バナーが表示される',
    {
      tag: [
        '@case:legacy-scenario-import-banner',
        '@variant:booth',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      const distribution = page.getByRole('region', {
        name: '配布',
        exact: true,
      });
      const urlInput = distribution.getByRole('textbox', {
        name: '配布URL',
        exact: true,
      });
      const banner = distribution.getByRole('note');
      const distributeUrl = 'https://booth.pm/ja/items/12345';
      await urlInput.fill(distributeUrl);
      await expect(banner).toBeVisible();

      await expect(banner).toContainText(
        'この配布ページからシナリオ情報を読み込めます。',
      );
      const importLink = banner.getByRole('link', {
        name: 'URLから読み込む',
        exact: true,
      });
      await expect(importLink).toBeVisible();
      await expect(importLink).toHaveAttribute(
        'href',
        `/scenarios/import?url=${encodeURIComponent(distributeUrl)}`,
      );
    },
  );

  test(
    'TALTO URLを入力するとインポート誘導バナーが表示される',
    {
      tag: [
        '@case:legacy-scenario-import-banner',
        '@variant:talto',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      const distribution = page.getByRole('region', {
        name: '配布',
        exact: true,
      });
      const urlInput = distribution.getByRole('textbox', {
        name: '配布URL',
        exact: true,
      });
      const banner = distribution.getByRole('note');
      const distributeUrl = 'https://talto.cc/projects/abc123';
      await urlInput.fill(distributeUrl);
      await expect(banner).toBeVisible();

      await expect(banner).toContainText(
        'この配布ページからシナリオ情報を読み込めます。',
      );
      const importLink = banner.getByRole('link', {
        name: 'URLから読み込む',
        exact: true,
      });
      await expect(importLink).toBeVisible();
      await expect(importLink).toHaveAttribute(
        'href',
        `/scenarios/import?url=${encodeURIComponent(distributeUrl)}`,
      );
    },
  );

  test(
    '非対応URLを入力してもバナーは表示されない',
    {
      tag: [
        '@case:legacy-scenario-import-banner',
        '@variant:unsupported',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      const distribution = page.getByRole('region', {
        name: '配布',
        exact: true,
      });
      const urlInput = distribution.getByRole('textbox', {
        name: '配布URL',
        exact: true,
      });
      const banner = distribution.getByRole('note');
      const distributeUrl = 'https://booth.pm/ja/items/12345';
      await urlInput.fill(distributeUrl);
      await expect(banner).toBeVisible();

      const unsupportedUrl = 'https://example.com/some-page';
      await urlInput.fill(unsupportedUrl);
      await expect(urlInput).toHaveValue(unsupportedUrl);
      await expect(banner).toBeHidden();
    },
  );

  test('空の状態ではバナーは表示されない', async ({ page }) => {
    const banner = page.getByRole('note');
    await expect(banner).not.toBeVisible();
  });

  test('バナーの「URLから読み込む」リンクが正しいURLに遷移する', async ({
    page,
  }) => {
    const boothUrl = 'https://booth.pm/ja/items/12345';
    const urlInput = page.getByRole('textbox', { name: '配布URL' });
    await urlInput.fill(boothUrl);

    const banner = page.getByRole('note');
    await expect(banner).toBeVisible({ timeout: 5_000 });

    const importLink = banner.getByRole('link', { name: 'URLから読み込む' });
    await expect(importLink).toBeVisible();
    await importLink.click();

    await expect(page).toHaveURL(
      `/scenarios/import?url=${encodeURIComponent(boothUrl)}`,
    );
  });

  test(
    'BOOTH URLを入力後に削除するとバナーが消える',
    {
      tag: [
        '@case:legacy-scenario-import-banner',
        '@variant:clear',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      const distribution = page.getByRole('region', {
        name: '配布',
        exact: true,
      });
      const urlInput = distribution.getByRole('textbox', {
        name: '配布URL',
        exact: true,
      });
      const banner = distribution.getByRole('note');
      const distributeUrl = 'https://booth.pm/ja/items/12345';
      await urlInput.fill(distributeUrl);
      await expect(banner).toBeVisible();

      await urlInput.clear();
      await expect(urlInput).toHaveValue('');
      await expect(banner).toBeHidden();
    },
  );
});
