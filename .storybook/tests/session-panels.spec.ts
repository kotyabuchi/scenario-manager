import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const openStory = async (page: Page, id: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await expect(page.locator('#storybook-root')).not.toBeEmpty({
    timeout: 30_000,
  });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
};

test('PCでは一覧と詳細が独立してスクロールし、詳細の目次が現在地に追従する', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1920, height: 480 });
  await openStory(page, 'pages-sessions-一覧--detail-open');
  const list = page.getByRole('region', { name: 'セッション一覧' });
  const detail = page.getByRole('region', { name: 'セッション詳細' });
  const listViewport = list.locator(
    '[data-browse-panel="compact"] > div > [data-can-scroll-down]',
  );
  const detailViewport = detail.locator(
    ':scope > div > [data-can-scroll-down]',
  );
  const participants = detail
    .locator('[data-browse-panel-detail-aside]')
    .getByRole('navigation', { name: '目次' })
    .getByRole('link', { name: '参加者' });

  const compact = list.getByRole('navigation', { name: 'セッション' });
  await expect(compact.getByRole('link', { name: '一覧に戻る' })).toBeVisible();
  await expect(compact.getByRole('button', { name: '絞り込み' })).toBeVisible();
  await expect(compact.getByText('すべて', { exact: true })).toBeVisible();
  const currentRow = list.locator('a[aria-current="page"]');
  await expect(currentRow).toHaveCount(1);
  await expect(currentRow).toHaveAccessibleDescription(
    /クトゥルフ神話TRPG.*20:00〜 ・ 主催 ・ GM/,
  );
  await expect(listViewport).toHaveCSS('overflow-y', 'auto');
  await expect(detailViewport).toHaveCSS('overflow-y', 'auto');
  await expect(participants).toBeInViewport();
  const detailTop = await detailViewport.evaluate(
    (element) => element.scrollTop,
  );
  const pageTop = await page.evaluate(() => window.scrollY);
  const listTop = await listViewport.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
  expect(listTop).toBeGreaterThan(0);
  await expect(detailViewport).toHaveJSProperty('scrollTop', detailTop);

  await participants.click();
  await expect
    .poll(() => detailViewport.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(detailTop);
  await expect(participants).toHaveAttribute('aria-current', 'location');
  const participantList = detail
    .getByRole('region', { name: '参加者', exact: true })
    .getByRole('list');
  await expect(participantList).toHaveCSS(
    'grid-template-columns',
    /^\d+(?:\.\d+)?px \d+(?:\.\d+)?px$/,
  );
  const avatar = participantList.getByTestId('avatar').first();
  await expect(avatar).toHaveCSS('width', '40px');
  await expect(avatar).toHaveCSS('height', '40px');
  await expect(avatar).toHaveAttribute('data-shape', 'circle');
  await expect(listViewport).toHaveJSProperty('scrollTop', listTop);
  expect(await page.evaluate(() => window.scrollY)).toBe(pageTop);
});

test('複数日の日付と4種類の時刻を表示する', async ({ page }) => {
  await openStory(page, 'components-blocks-sessionschedule--multiple-dates');
  const rows = page.locator('#storybook-root li');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('20:00〜23:00');
  await expect(rows.nth(1)).toContainText('20:00〜');
  await expect(rows.nth(2)).toContainText('〜18:00');
  await expect(rows.nth(3)).toContainText('11/4(水)');
  await expect(rows.nth(3)).not.toContainText('〜');
});
