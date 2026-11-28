import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { cleanupE2ESession, generateE2ESessionName } from '../helpers/cleanup';
import { getNextWeekDateTimeLocal } from '../helpers/datetime';
import { ApplicationsPage } from '../pages/applications-page';
import { AvailabilityPage } from '../pages/availability-page';
import { SessionNewPage } from '../pages/session-new-page';
import { SessionsPage } from '../pages/sessions-page';

/**
 * セッションサブページの構造検証E2Eテスト（認証必須）
 *
 * beforeAllで1つのセッションを作成し、各サブページのテストで共有する。
 */

let sessionId: string;

test.beforeAll(async ({ browser }) => {
  const context = await browser.newContext({
    storageState: 'e2e/.auth/user.json',
  });
  const page = await context.newPage();
  const sessionNewPage = new SessionNewPage(page);
  await sessionNewPage.goto();

  const name = generateE2ESessionName('subpages');
  await sessionNewPage.fillMinimum(
    name,
    'サブページ構造検証用テストセッション',
  );
  await sessionNewPage.submit();
  await page.waitForURL(/\/sessions\/(?!new$)[^/]+$/);

  sessionId = page.url().match(/\/sessions\/([^/]+)/)?.[1] ?? '';
  await page.close();
  await context.close();
});

test.afterAll(async () => {
  await cleanupE2ESession(sessionId);
});

test('公開・個人の詳細URLを直接開いて同じセッションを確認できる', async ({
  page,
}) => {
  const { detailPane } = new SessionsPage(page);
  for (const base of ['/recruitments', '/sessions'] as const) {
    await page.goto(`${base}/${sessionId}`);
    await expect(detailPane.getByRole('heading', { level: 1 })).toContainText(
      'subpages',
    );
    await expect(
      detailPane.getByRole('navigation', { name: '目次' }),
    ).toBeVisible();
    await expect(
      detailPane.getByRole('link', { name: '一覧に戻る' }),
    ).toHaveAttribute('href', base);
  }
});

test('未認証の公開詳細ではGMメモと編集操作が表示されない', async ({
  browser,
}) => {
  // 設定のログイン状態を引き継がず、未ログインのブラウザで開く
  const context = await browser.newContext({
    storageState: { cookies: [], origins: [] },
  });
  try {
    const page = await context.newPage();
    const { detailPane } = new SessionsPage(page);
    await page.goto(`/recruitments/${sessionId}`);
    await expect(detailPane.getByRole('heading', { level: 1 })).toContainText(
      'subpages',
    );
    await expect(page.getByRole('heading', { name: 'GMメモ' })).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: '基本情報を編集' }),
    ).toHaveCount(0);
    await expect(page.getByRole('link', { name: '申請管理' })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('個人一覧から申請管理を経由して検索条件とカードのフォーカスへ戻る', async ({
  page,
}) => {
  await page.goto('/sessions?upcomingSort=created_desc');
  const card = page.locator(`a[href^="/sessions/${sessionId}?"]`);
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(new RegExp(`/sessions/${sessionId}\\?`));
  await expect(page.getByRole('navigation', { name: '目次' })).toBeVisible();
  await page.getByRole('link', { name: '申請管理' }).click();
  await expect(page).toHaveURL(
    new RegExp(`/sessions/${sessionId}/applications\\?`),
  );
  await page.getByRole('link', { name: '戻る', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/sessions/${sessionId}\\?`));
  await page.getByRole('link', { name: '一覧に戻る' }).click();
  await expect(page).toHaveURL(/\/sessions\?upcomingSort=created_desc$/);
  await expect(card).toBeVisible();
  await expect(card).toBeFocused();
});

test.describe('申請管理ページ', () => {
  let applicationsPage: ApplicationsPage;

  test.beforeEach(async ({ page }) => {
    applicationsPage = new ApplicationsPage(page);
    await applicationsPage.goto(sessionId);
  });

  test('ページタイトルが表示される', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: '参加申請管理' }),
    ).toBeVisible();
  });

  test('ステータスフィルターに3つの選択肢がある', async () => {
    await applicationsPage.openFilter();
    await expect(applicationsPage.filterOption('すべて')).toBeVisible();
    await expect(applicationsPage.filterOption('承認待ち')).toBeVisible();
    await expect(applicationsPage.filterOption('承認済み')).toBeVisible();
  });

  test('フィルターは初期状態で「すべて」', async () => {
    await expect(applicationsPage.filterTrigger).toContainText('すべて');
  });

  test('フィルター切り替えが動作する', async () => {
    await applicationsPage.selectFilter('承認待ち');
    await expect(applicationsPage.filterTrigger).toContainText('承認待ち');
  });

  test('GM（セッション作成者）が自動参加者として表示される', async ({
    page,
  }) => {
    // セッション作成者はGMとして自動的に参加者になる
    // サマリーの参加予定者数（progressbar）と「/ N名」表示で確認
    await expect(
      page.getByRole('progressbar', { name: '参加予定者数' }),
    ).toBeVisible();
    await expect(page.getByText(/\/\s*\d+\s*名/).first()).toBeVisible();
  });

  test('a11y違反がない', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .include('header')
      .include('main')
      .disableRules([
        'color-contrast',
        'heading-order',
        'landmark-unique',
        'landmark-main-is-top-level',
        'landmark-no-duplicate-main',
      ])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('スケジュール提出ページ', () => {
  // DB保存テストが並列実行で競合するためシリアル実行
  test.describe.configure({ mode: 'serial' });
  let availabilityPage: AvailabilityPage;

  test.beforeEach(async ({ page }) => {
    availabilityPage = new AvailabilityPage(page);
    await availabilityPage.goto(sessionId);
  });

  test('ページタイトルが表示される', async () => {
    await expect(availabilityPage.pageTitle).toBeVisible();
  });

  test('追加フォームが表示される', async () => {
    await expect(availabilityPage.startInput).toBeVisible();
    await expect(availabilityPage.endInput).toBeVisible();
    await expect(availabilityPage.addButton).toBeVisible();
  });

  test('空状態メッセージが表示される', async () => {
    await expect(availabilityPage.emptyScheduleMessage).toBeVisible();
  });

  test('時間帯を追加すると件数が更新される', async () => {
    const start = getNextWeekDateTimeLocal(0, 14, 0);
    const end = getNextWeekDateTimeLocal(0, 16, 0);
    await availabilityPage.addTimeBlock(start, end);
    await expect(availabilityPage.scheduleCountText).toBeVisible();
  });

  test('保存すると成功メッセージが表示される', async () => {
    const start = getNextWeekDateTimeLocal(0, 14, 0);
    const end = getNextWeekDateTimeLocal(0, 16, 0);
    await availabilityPage.addTimeBlock(start, end);
    await availabilityPage.save();
    await expect(availabilityPage.successMessage).toBeVisible();
  });

  test('保存後リロードするとスケジュールが表示されている', async ({ page }) => {
    // シリアル実行の前のテストでスケジュールが保存済み
    // ページ遷移直後にスケジュールが表示されていることを確認
    await expect(availabilityPage.scheduleCountText).toBeVisible();

    // リロード後も維持されていることを確認
    await page.reload();
    await expect(availabilityPage.scheduleCountText).toBeVisible();
  });

  test('a11y違反がない', async ({ page }) => {
    const results = await new AxeBuilder({ page })
      .include('header')
      .include('main')
      .disableRules([
        'color-contrast',
        'heading-order',
        'landmark-unique',
        'landmark-main-is-top-level',
        'landmark-no-duplicate-main',
      ])
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

test.describe('日程確定ページ', () => {
  test('RECRUITINGフェーズでアクセスするとリダイレクトされる', async ({
    page,
  }) => {
    await page.goto(`/sessions/${sessionId}/schedule/confirm`);
    await expect(page).toHaveURL(`/sessions/${sessionId}`);
  });
});
