import { expect, test } from '@playwright/test';

import { SessionsPage } from '../pages/sessions-page';

/**
 * セッション タブナビゲーションのE2Eテスト
 */
test.describe('セッション一覧のURL互換', () => {
  test('旧公開URLは検索条件を保持して募集へ移行する', async ({ page }) => {
    await page.goto('/sessions?tab=public&q=深淵&publicSort=created_desc');
    await expect(page).toHaveURL(/\/recruitments\?/);
    const url = new URL(page.url());
    expect(url.searchParams.get('q')).toBe('深淵');
    expect(url.searchParams.get('publicSort')).toBe('created_desc');
    expect(url.searchParams.has('tab')).toBe(false);
    const sessionsPage = new SessionsPage(page);
    await expect(sessionsPage.resultCount).toBeVisible();
    await expect(
      sessionsPage.listPane.getByRole('button', {
        name: '深淵の条件を外す',
        exact: true,
      }),
    ).toBeVisible();
  });

  for (const [tab, path, message] of [
    ['upcoming', '/sessions', '参加予定を確認するにはログインが必要です'],
    [
      'history',
      '/sessions/history',
      '参加履歴を確認するにはログインが必要です',
    ],
  ] as const) {
    test(`旧${tab} URLから${path}へ移行し未認証案内を表示する`, async ({
      page,
    }) => {
      await page.goto(`/sessions?tab=${tab}`);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      // ストリーミング中は Suspense の差し込み前の隠し要素（div[hidden]）にも同じ案内が一時的に残るので、表示中の要素に絞る。
      await expect(
        page.getByText(message).filter({ visible: true }),
      ).toBeVisible();
    });
  }
});
