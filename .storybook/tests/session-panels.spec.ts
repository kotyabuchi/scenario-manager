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

const story = 'pages-sessions-一覧-components-sessionworkspace--detail-open';

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
]) {
  test(`${viewport.width}pxの詳細目次は詳細ペインだけをスクロールする`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openStory(page, story);
    const list = page.locator('section[aria-label="セッション一覧"]');
    const detail = page.locator('section[aria-label="セッション詳細"]');
    await expect(detail).toBeVisible();
    if (viewport.width > 1000) {
      await expect(list).toBeVisible();
      await expect(list.locator('a[aria-current="page"]')).toHaveCount(1);
      const panes = await Promise.all([
        list.boundingBox(),
        detail.boundingBox(),
      ]);
      expect(panes[0]).not.toBeNull();
      expect(panes[1]).not.toBeNull();
      if (panes[0] && panes[1]) {
        expect(Math.abs(panes[0].width - panes[1].width)).toBeLessThan(2);
        expect(panes[0].x + panes[0].width).toBeLessThan(panes[1].x);
      }
      const cards = list.getByRole('link');
      expect(await cards.count()).toBeGreaterThanOrEqual(2);
      const first = await cards.nth(0).boundingBox();
      const second = await cards.nth(1).boundingBox();
      expect(first).not.toBeNull();
      expect(second).not.toBeNull();
      if (first && second) {
        expect(Math.abs(first.y - second.y)).toBeLessThan(2);
        expect(first.x + first.width).toBeLessThanOrEqual(second.x);
      }
    } else {
      await expect(list).toBeHidden();
    }
    const before = await page.evaluate(() => window.scrollY);
    const listBefore = await list.evaluate((element) => element.scrollTop);
    await detail
      .getByRole('navigation', { name: '目次' })
      .getByRole('link', { name: 'タイムライン' })
      .click();
    await expect
      .poll(() => detail.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    expect(await page.evaluate(() => window.scrollY)).toBe(before);
    expect(await list.evaluate((element) => element.scrollTop)).toBe(
      listBefore,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width + 1);
  });
}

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
