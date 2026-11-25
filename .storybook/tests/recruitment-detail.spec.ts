import { expect, test } from '@playwright/test';

import type { Page } from '@playwright/test';

const openStory = async (page: Page, id: string) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`);
  await expect(page.locator('#storybook-root')).not.toBeEmpty({
    timeout: 30_000,
  });
  await expect(page.locator('.sb-errordisplay')).toBeHidden();
};

for (const viewport of [
  { width: 1920, height: 1080 },
  { width: 390, height: 844 },
]) {
  test(`募集検索は開閉・適用・リセットできる ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const apiRequests: string[] = [];
    page.on('request', (request) => {
      if (request.url().includes('/api/sessions/'))
        apiRequests.push(request.url());
    });
    await openStory(page, 'pages-recruitments-一覧--default');
    const advanced = page.getByRole('button', { name: '詳細フィルター' });
    await expect(advanced).toHaveAttribute('aria-expanded', 'false');
    await advanced.click();
    await expect(advanced).toHaveAttribute('aria-expanded', 'true');
    await expect(
      page.getByRole('combobox', { name: 'システム', exact: true }),
    ).toBeVisible();
    await page
      .getByRole('searchbox', { name: 'シナリオ名' })
      .fill('存在しない固有シナリオ');
    await page.getByRole('button', { name: 'この条件で検索' }).click();
    await expect(page.getByText('0件の募集', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'リセット', exact: true }).click();
    await page.getByRole('button', { name: 'この条件で検索' }).click();
    await expect(page.getByText('4件の募集', { exact: true })).toBeVisible();
    await expect(page.locator('main a[href^="/recruitments/0"]')).toHaveCount(
      4,
    );
    expect(apiRequests).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width + 1);
  });

  test(`募集カードはGM・時間・残席・詳細導線を表示する ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openStory(page, 'pages-recruitments-一覧--default');
    const cards = page.locator('main a[href^="/recruitments/0"]');
    await expect(cards).toHaveCount(4);
    const card = cards.first();
    await expect(card).toContainText('GM：GM太郎');
    await expect(card).toContainText('約3-4時間');
    await expect(card).toContainText('あと2人');
    await expect(card).toContainText('募集内容');
    const boxes = await Promise.all([
      cards.nth(0).boundingBox(),
      cards.nth(1).boundingBox(),
    ]);
    if (!boxes[0] || !boxes[1])
      throw new Error('募集カードが表示されていません');
    if (viewport.width > 1000)
      expect(Math.abs(boxes[0].y - boxes[1].y)).toBeLessThan(2);
    else expect(boxes[1].y).toBeGreaterThan(boxes[0].y);
  });

  test(`複数日の日付列と時刻列を揃える ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openStory(page, 'pages-recruitments-詳細--multiple-dates');
    const firstDate = page.getByText('11/8(日)', { exact: true });
    const lastDate = page.getByText('11/10(火)', { exact: true });
    await expect(firstDate).toBeVisible();
    await expect(lastDate).toBeVisible();
    const dates = await Promise.all([
      firstDate.boundingBox(),
      lastDate.boundingBox(),
    ]);
    if (!dates[0] || !dates[1]) throw new Error('複数日程が表示されていません');
    expect(dates[0].x).toBe(dates[1].x);
    const times = page.getByText('20:00〜23:00', { exact: true });
    await expect(times).toHaveCount(2);
    const firstTime = await times.first().boundingBox();
    if (!firstTime) throw new Error('時刻が表示されていません');
    expect(firstTime.x).toBeGreaterThan(dates[0].x);
    expect(
      Math.abs(firstTime.y + firstTime.height - dates[0].y - dates[0].height),
    ).toBeLessThan(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width);
  });

  test(`公開詳細は概要・目次・連続セクションと参加導線を表示する ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await openStory(page, 'pages-recruitments-詳細--default');
    const title = page.getByRole('heading', {
      name: '深淵の呼び声 - 第1回セッション',
      level: 1,
    });
    const toc = page.getByRole('navigation', { name: '目次' });
    const order = await Promise.all([title.boundingBox(), toc.boundingBox()]);
    if (!order[0] || !order[1])
      throw new Error('概要と目次が表示されていません');
    expect(order[0].y).toBeLessThan(order[1].y);
    expect(
      await toc.evaluate((element) => getComputedStyle(element).flexWrap),
    ).toBe('wrap');
    for (const band of await page.locator('[data-section-heading]').all()) {
      expect(
        await band.evaluate(
          (element) => getComputedStyle(element).borderRadius,
        ),
      ).toBe('0px');
      expect(
        await band.evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).borderLeftWidth),
        ),
      ).toBeGreaterThan(0);
    }
    await expect(
      page.getByRole('heading', { name: 'GMメモ', exact: true }),
    ).toHaveCount(0);
    const apply = page.getByRole('button', { name: '参加申請', exact: true });
    await expect(apply).toBeVisible();
    await apply.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByRole('dialog')).toContainText('ログイン');
  });
}

for (const width of [320, 390, 820, 1920]) {
  test(`2ペインの参加ボタン全体がナビに隠れない ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await openStory(page, 'pages-recruitments-一覧--detail-open');
    const pane = page.locator('section[aria-label="セッション詳細"]');
    const apply = pane.getByRole('button', { name: '参加申請', exact: true });
    await expect(apply).toBeVisible();
    for (const fraction of [0, 0.5, 1]) {
      await pane.evaluate((element, value) => {
        element.scrollTop =
          (element.scrollHeight - element.clientHeight) * value;
      }, fraction);
      await expect
        .poll(() =>
          apply.evaluate((element) => {
            const rect = element.getBoundingClientRect();
            return [
              [rect.left + rect.width / 2, rect.top + 2],
              [rect.left + rect.width / 2, rect.bottom - 2],
              [rect.left + 2, rect.top + rect.height / 2],
              [rect.right - 2, rect.top + rect.height / 2],
            ].every(([x = 0, y = 0]) => {
              const hit = document.elementFromPoint(x, y);
              return hit !== null && element.contains(hit);
            });
          }),
        )
        .toBe(true);
    }
    await apply.click();
    await expect(page.getByRole('dialog')).toContainText('ログイン');
  });
}

test('ログイン済みの未参加者は既存の参加申請ダイアログを開ける', async ({
  page,
}) => {
  await openStory(page, 'pages-recruitments-詳細--signed-in-guest');
  await page.getByRole('button', { name: '参加申請', exact: true }).click();
  await expect(page.getByRole('dialog', { name: /参加申請/ })).toBeVisible();
});

test('管理者詳細の編集と秘密セクションを維持する', async ({ page }) => {
  await openStory(page, 'pages-sessions-詳細--default');
  await expect(
    page.getByRole('heading', { name: 'GMメモ', exact: true }),
  ).toBeVisible();
  await page.getByRole('button', { name: '基本情報を編集' }).click();
  await expect(
    page.getByRole('textbox', { name: /セッション名/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'キャンセル', exact: true }).click();
  await expect(
    page.getByRole('heading', {
      name: '深淵の呼び声 - 第1回セッション',
      level: 1,
    }),
  ).toBeVisible();
});

test('残席注意でも所要時間を隠さず、上限不明の残席を捏造しない', async ({
  page,
}) => {
  await openStory(
    page,
    'pages-sessions-一覧-components-sessioncard--public-few-seats-left',
  );
  await expect(page.locator('#storybook-root')).toContainText('約3-4時間');
  await expect(page.locator('#storybook-root')).toContainText('あと1人');
  await openStory(
    page,
    'pages-sessions-一覧-components-sessioncard--public-unknown-capacity',
  );
  await expect(page.locator('#storybook-root')).not.toContainText('あと');
});
