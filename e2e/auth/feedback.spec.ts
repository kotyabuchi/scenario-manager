import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { FeedbackPage } from '../pages/feedback-page';

/**
 * フィードバック一覧ページのE2Eテスト（認証必須）
 */
test.describe('フィードバック一覧', () => {
  let feedbackPage: FeedbackPage;

  test.beforeEach(async ({ page }) => {
    feedbackPage = new FeedbackPage(page);
    await feedbackPage.goto();
  });

  test('ページヘッダーが表示される', async () => {
    await expect(feedbackPage.heading).toBeVisible();
  });

  test('検索入力が表示される', async () => {
    await expect(feedbackPage.searchInput).toBeVisible();
  });

  test('フィードバック投稿の入口が表示される', async ({ isMobile }) => {
    if (isMobile) {
      const menu = await feedbackPage.openQuickActions();
      await expect(
        menu.getByRole('button', { name: 'フィードバック', exact: true }),
      ).toBeVisible();
    } else {
      await expect(feedbackPage.newPostButton).toBeVisible();
    }
  });

  test('投稿モーダルを開いて種類のタイルを選べる', async () => {
    await feedbackPage.openPostDialog();

    const dialog = feedbackPage.postDialog;
    await expect(dialog).toBeVisible();
    const categories = dialog.getByRole('radiogroup', { name: '種類' });
    await expect(categories.getByRole('radio')).toHaveCount(4);
    await categories.getByText('画面・操作性', { exact: true }).click();
    await expect(
      categories.getByRole('radio', { name: '画面・操作性' }),
    ).toBeChecked();
    await expect(
      categories.getByRole('radio', { name: '機能要望' }),
    ).not.toBeChecked();
  });

  test('投稿モーダルの必須欄を空で送ると検証メッセージが表示される', async () => {
    await feedbackPage.openPostDialog();

    const dialog = feedbackPage.postDialog;
    await dialog.getByRole('button', { name: '送信する' }).click();
    await expect(dialog.getByText('タイトルを入力してください')).toBeVisible();
    await expect(dialog.getByText('詳細を入力してください')).toBeVisible();
  });

  test('対象の種類でスクリーンショットを選び、プレビューから外せる', async () => {
    await feedbackPage.openPostDialog();

    const dialog = feedbackPage.postDialog;
    const categories = dialog.getByRole('radiogroup', { name: '種類' });
    const attach = dialog.getByRole('button', {
      name: 'スクリーンショットを添付',
    });

    await expect(
      categories.getByRole('radio', { name: '機能要望' }),
    ).toBeChecked();
    await expect(attach).toHaveCount(0);
    await categories.getByText('画面・操作性', { exact: true }).click();
    await expect(attach).toBeVisible();
    await categories.getByText('その他', { exact: true }).click();
    await expect(attach).toHaveCount(0);
    await categories.getByText('不具合', { exact: true }).click();
    await expect(attach).toBeVisible();

    await dialog.locator('input[type="file"]').setInputFiles({
      name: 'screenshot.png',
      mimeType: 'image/png',
      buffer: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4//8/AAX+Av4N70a4AAAAAElFTkSuQmCC',
        'base64',
      ),
    });

    const preview = dialog.getByRole('img', {
      name: '添付するスクリーンショット',
    });
    await expect(preview).toBeVisible();
    await dialog
      .getByRole('button', { name: 'スクリーンショットを外す' })
      .click();
    await expect(preview).toHaveCount(0);
    await expect(attach).toBeVisible();
  });

  test('フィードバック件数が表示される', async () => {
    await expect(feedbackPage.resultCount).toBeVisible();
  });

  test('フィードバックカードが表示される', async () => {
    await expect(feedbackPage.resultCount).toBeVisible();
    // データがある場合のみ
    const count = await feedbackPage.feedbackCards.count();
    if (count > 0) {
      await expect(feedbackPage.feedbackCards.first()).toBeVisible();
    }
  });

  test('カードをクリックすると詳細ページに遷移する', async ({ page }) => {
    await expect(feedbackPage.resultCount).toBeVisible();
    const count = await feedbackPage.feedbackCards.count();
    if (count === 0) {
      test.skip();
      return;
    }
    await feedbackPage.clickCard(0);
    await expect(page).toHaveURL(/\/feedback\/.+/);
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
