import { expect, test } from '@playwright/test';

import { SessionsPage } from '../pages/sessions-page';

/**
 * セッション公開卓のE2Eテスト
 */
test.describe('セッション公開卓', () => {
  let sessionsPage: SessionsPage;

  test.beforeEach(async ({ page }) => {
    sessionsPage = new SessionsPage(page);
    await sessionsPage.goto();
  });

  test('募集一覧ページが表示される', async ({ page }) => {
    await expect(page).toHaveTitle(/募集/);
  });

  test('募集の見出しと検索結果が表示される', async ({ page }) => {
    await expect(sessionsPage.resultCount).toBeVisible();
    await expect(
      sessionsPage.listPane.getByRole('heading', {
        name: '募集',
        level: 1,
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole('tablist')).toHaveCount(0);
  });

  test('セッションカードまたは空メッセージが表示される', async () => {
    // 件数表示を待ってからカードの有無を確認
    await expect(sessionsPage.resultCount).toBeVisible();
    const countText = await sessionsPage.resultCount.textContent();
    const isZero = countText?.startsWith('0件');

    if (isZero) {
      await expect(
        sessionsPage.listPane.getByText(
          /条件に一致するセッションが見つかりませんでした|公開中のセッションはまだありません/,
        ),
      ).toBeVisible();
    } else {
      await expect(sessionsPage.sessionCards.first()).toBeVisible();
    }
  });

  test('検索結果の件数が表示される', async () => {
    await expect(sessionsPage.resultCount).toBeVisible();
  });

  test('ソートを変更するとURLに反映される', async ({ page }) => {
    await sessionsPage.selectSort('新着順');
    await expect(page).toHaveURL(/publicSort=created_desc/);
  });
});
