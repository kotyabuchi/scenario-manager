import { expect, test } from '@playwright/test';

/**
 * Input の置き場所別の見た目（appearance）のフォーカス表示。
 * スタイルの詳細度は jsdom では計算されないため、実ブラウザで確認する。
 */
test.beforeEach(async ({ page }) => {
  await page.goto('/iframe.html?id=elements-input--appearances&viewMode=story');
  // この Story は入力欄だけでテキストが無いため、toBeEmpty ではなく入力欄の表示で描画完了を待つ
  await expect(page.getByRole('textbox').first()).toBeVisible({
    timeout: 30_000,
  });
  // トランジションの途中の値を読まないようにする
  await page.addStyleTag({
    content: '*, *::before, *::after { transition: none !important; }',
  });
});

test('onPanel はクリックでフォーカスしても外側のリングを出さず、内側の影で示す', async ({
  page,
}) => {
  const input = page.getByPlaceholder('onPanel: 暗めの背景の上（白い地）');
  await input.click();
  await expect(input).toBeFocused();

  const wrapper = input.locator('..');
  await expect(wrapper).toHaveCSS('outline-style', 'none');
  await expect(wrapper).toHaveCSS('box-shadow', /inset/);
});

test('onPanel は Tab で移動して入ったときは 2px のリングを出す', async ({
  page,
}) => {
  const onCard = page.getByPlaceholder('onCard: 白い面の上（灰色の地）');
  const onPanel = page.getByPlaceholder('onPanel: 暗めの背景の上（白い地）');
  // 直前の入力欄からキーボードで移る
  await onCard.click();
  await page.keyboard.press('Tab');
  await expect(onPanel).toBeFocused();

  const wrapper = onPanel.locator('..');
  await expect(wrapper).toHaveCSS('outline-style', 'solid');
  await expect(wrapper).toHaveCSS('outline-width', '2px');
});

test('onPanel はキーボードで入った後でも、クリックし直すとリングを消す', async ({
  page,
}) => {
  const onCard = page.getByPlaceholder('onCard: 白い面の上（灰色の地）');
  const onPanel = page.getByPlaceholder('onPanel: 暗めの背景の上（白い地）');
  await onCard.click();
  await page.keyboard.press('Tab');
  await onCard.click();
  await onPanel.click();
  await expect(onPanel).toBeFocused();
  await expect(onPanel.locator('..')).toHaveCSS('outline-style', 'none');
});

test('onCard はクリックでフォーカスすると 2px のリングを出す', async ({
  page,
}) => {
  const input = page.getByPlaceholder('onCard: 白い面の上（灰色の地）');
  await input.click();
  await expect(input).toBeFocused();

  const wrapper = input.locator('..');
  await expect(wrapper).toHaveCSS('outline-style', 'solid');
  await expect(wrapper).toHaveCSS('outline-width', '2px');
});

test('prefix のアイコンをクリックしても入力欄にフォーカスする', async ({
  page,
}) => {
  const input = page.getByPlaceholder('onPanel: 暗めの背景の上（白い地）');
  await input.locator('..').locator('svg').click();
  await expect(input).toBeFocused();
});
