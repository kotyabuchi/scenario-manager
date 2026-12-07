import { expect, test } from '@playwright/test';

test(
  'シナリオ検索の3条件を1つずつ切り替えられる',
  {
    tag: [
      '@case:storybook-session-scenario-search-filters',
      '@variant:smart-filters',
      '@binding:main',
    ],
  },
  async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    const story = 'pages-sessions-詳細--default';
    await page.goto(
      `/iframe.html?id=${encodeURIComponent(story)}&viewMode=story`,
    );
    const detail = page.getByRole('region', {
      name: 'セッション詳細',
      exact: true,
    });
    await detail
      .getByRole('button', { name: '基本情報を編集', exact: true })
      .click();
    await detail
      .getByRole('button', { name: 'シナリオを変更', exact: true })
      .click();

    const filters = page
      .getByRole('dialog', { name: 'シナリオを選ぶ', exact: true })
      .getByRole('group', { name: 'スマートフィルタ', exact: true });
    const names = ['PLが未プレイ', 'GMが回せる', 'メンバーが保有'];
    const chip = (name: string) =>
      filters.getByRole('button', { name, exact: true });

    for (const name of names) {
      await test.step(`${name}だけをオフにして元に戻す`, async () => {
        await expect(chip(name)).toHaveAttribute('aria-pressed', 'true');
        await chip(name).click();
        await expect(chip(name)).toHaveAttribute('aria-pressed', 'false');
        for (const unchanged of names.filter((option) => option !== name)) {
          await expect(chip(unchanged)).toHaveAttribute('aria-pressed', 'true');
        }
        await chip(name).click();
        await expect(chip(name)).toHaveAttribute('aria-pressed', 'true');
      });
    }
  },
);
