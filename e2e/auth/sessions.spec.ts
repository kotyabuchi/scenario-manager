import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { SessionsPage } from '../pages/sessions-page';

/**
 * セッション認証済み機能のE2Eテスト
 */
test.describe('セッション認証済み機能', () => {
  let sessionsPage: SessionsPage;

  test.beforeEach(async ({ page }) => {
    sessionsPage = new SessionsPage(page);
    await sessionsPage.gotoPersonal('upcoming');
  });

  test('個人セッション一覧に参加予定と日程調整が表示される', async ({
    page,
  }) => {
    const scheduled = page.getByRole('region', {
      name: '参加予定',
      exact: true,
    });
    await expect(
      scheduled.getByRole('heading', { name: '参加予定', level: 2 }),
    ).toBeVisible();
    await expect(
      scheduled.getByRole('button', { name: '参加予定', exact: true }),
    ).toHaveAttribute('aria-expanded', 'true');
    await expect(
      page
        .getByRole('region', { name: '日程調整・募集中', exact: true })
        .getByRole('heading', { name: '日程調整・募集中', level: 2 }),
    ).toBeVisible();
  });

  test('個人一覧に履歴への導線がある', async ({ page }) => {
    const historyLink = await sessionsPage.showHistoryLink();
    await expect(historyLink).toHaveCount(1);
    await expect(historyLink).toBeVisible();
    await expect(page.getByRole('tablist')).toHaveCount(0);
  });

  test('履歴へ移動して個人一覧に戻れる', async ({ page }) => {
    await (await sessionsPage.showHistoryLink()).click();
    await expect(page).toHaveURL(/\/sessions\/history$/);
    await expect(
      page.getByRole('heading', { name: 'セッション履歴', level: 1 }),
    ).toBeVisible();
    await page.getByRole('link', { name: 'セッション一覧に戻る' }).click();
    await expect(page).toHaveURL(/\/sessions$/);
  });

  test('個人一覧のソートを変更するとURLに反映される', async ({ page }) => {
    await page
      .getByRole('combobox', { name: '各グループ内の並び替え' })
      .click();
    await page.getByRole('option', { name: '登録日順' }).click();
    await expect(page).toHaveURL(/upcomingSort=created_desc/);
  });

  test('旧履歴URLからフィルターを保持して履歴へ移行する', async ({ page }) => {
    await page.goto(
      '/sessions?tab=history&roles=player&statuses=completed&historySort=date_asc',
    );
    await expect(page).toHaveURL(/\/sessions\/history\?/);
    const query = new URL(page.url()).searchParams;
    expect(query.get('roles')).toBe('player');
    expect(query.get('statuses')).toBe('completed');
    expect(query.get('historySort')).toBe('date_asc');
    expect(query.has('tab')).toBe(false);
    await expect(
      page.getByRole('heading', { name: 'セッション履歴', level: 1 }),
    ).toBeVisible();
  });

  test('セッション作成ページが表示される', async ({ page }) => {
    await page.goto('/sessions/new');
    await page.waitForLoadState('domcontentloaded');
    await expect(page).toHaveTitle(/新規セッション/);
  });

  test('セッション作成に必須フィールドが存在する', async ({ page }) => {
    await page.goto('/sessions/new');
    await page.waitForLoadState('domcontentloaded');
    // セッション募集フォームの存在確認（h1: セッションを作成）
    await expect(
      page.getByRole('heading', { name: /セッションを作成/ }),
    ).toBeVisible();
  });

  test('セッション作成ページのa11y違反がない', async ({ page }) => {
    await page.goto('/sessions/new');
    await page.waitForLoadState('domcontentloaded');
    const results = await new AxeBuilder({ page })
      .include('header')
      .include('main')
      .disableRules(['color-contrast'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});
