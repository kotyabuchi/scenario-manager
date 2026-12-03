import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { ProfilePage } from '../pages/profile-page';

/**
 * プロフィール設定のE2Eテスト（認証必須）
 */
test.describe('プロフィール設定', () => {
  let profilePage: ProfilePage;

  test.beforeEach(async ({ page }) => {
    profilePage = new ProfilePage(page);
    await profilePage.goto();
  });

  test('プロフィール設定ページが表示される', async ({ page }) => {
    await expect(page).toHaveTitle(/プロフィール設定/);
  });

  test('フォームフィールドが表示される', async () => {
    await expect(profilePage.userNameInput).toBeVisible();
    await expect(profilePage.nicknameInput).toBeVisible();
    await expect(profilePage.bioTextarea).toBeVisible();
  });

  test('現在のプロフィール情報がプリセットされている', async () => {
    // ユーザーIDと表示名には値がプリセットされている
    await expect(profilePage.userNameInput).not.toHaveValue('');
    await expect(profilePage.nicknameInput).not.toHaveValue('');
  });

  test('「公開プロフィールを開く」リンクが存在する', async () => {
    await expect(profilePage.publicProfileLink).toBeVisible();
  });

  test('公開プロフィールに遷移できる', async ({ page }) => {
    // 入力欄の初期値はハイドレーション後に入るため、入るまで待ってから読む。
    await expect(profilePage.nicknameInput).not.toHaveValue('');
    const nickname = await profilePage.nicknameInput.inputValue();
    await profilePage.publicProfileLink.click();
    await expect(page).toHaveURL(/\/users\//);
    await expect(
      page.getByRole('heading', { name: nickname, level: 1, exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'プロフィールを編集' }),
    ).toHaveAttribute('href', '/profile');
  });

  test('アクセシビリティ違反がない', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .include('header')
      .include('main')
      .disableRules(['color-contrast'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
