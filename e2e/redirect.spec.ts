import { expect, test } from '@playwright/test';

/**
 * 未ログインのユーザーが認証を必要とする画面を直接開くテスト
 * 認証なしプロジェクト（chromium / mobile-chrome）で実行
 */
test.describe('ログインが必要な画面の認証案内', () => {
  for (const [path, title] of [
    ['/profile', 'プロフィール設定'],
    ['/scenarios/new', 'シナリオ登録'],
    ['/sessions/new', '新規セッション'],
  ] as const) {
    test(`未ログインで ${path} を開くとログインを案内する`, async ({
      page,
    }) => {
      await page.goto(path);

      const dialog = page.getByRole('dialog', { name: 'ログイン / 新規登録' });
      await expect(dialog).toBeVisible();
      await expect(page).toHaveURL(path);
      await dialog.getByRole('button', { name: 'あとで' }).click();
      await expect(dialog).toBeHidden();

      const loginButton = page
        .getByRole('region', { name: title })
        .getByRole('button', { name: 'ログイン / 新規登録' });
      await expect(loginButton).toBeVisible();
      await loginButton.click();
      await expect(dialog).toBeVisible();
    });
  }
});
