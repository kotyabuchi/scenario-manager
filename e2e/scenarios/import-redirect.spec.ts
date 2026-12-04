import { expect, test } from '@playwright/test';

/**
 * 未ログインのユーザーがインポート画面を直接開くテスト
 * 認証なしプロジェクト（chromium / mobile-chrome）で実行
 */
test.describe('インポート画面の認証案内', () => {
  test('未ログインでもクエリを保持したままログインを案内する', async ({
    page,
  }) => {
    const path = '/scenarios/import?url=https%3A%2F%2Fexample.com%2Fscenario';
    await page.goto(path);

    const dialog = page.getByRole('dialog', { name: 'ログイン / 新規登録' });
    await expect(dialog).toBeVisible();
    await expect(page).toHaveURL(path);
    await dialog.getByRole('button', { name: 'あとで' }).click();
    await expect(dialog).toBeHidden();

    await expect(
      page
        .getByRole('region', { name: '配布ページから読み込む' })
        .getByRole('button', { name: 'ログイン / 新規登録' }),
    ).toBeVisible();
  });
});
