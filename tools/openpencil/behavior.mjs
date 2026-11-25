import {
  expectedBehaviorKeys,
  verifyBadge,
  verifyIconButton,
} from './behavior-additions.mjs';
import { stableJson } from './lib.mjs';

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** ネイティブのデザイン部品で代用できないArk UIの操作を実Storyで確認する。 */
export const verifyBehavior = async ({ root, project }) => {
  const require = createRequire(join(root, 'package.json'));
  process.env.PLAYWRIGHT_BROWSERS_PATH ??= join(
    require('node:os').homedir(),
    'AppData/Local/ms-playwright',
  );
  const { chromium } = require('playwright'),
    browser = await chromium.launch(),
    results = [];
  const verify = (key, condition) => {
    if (!condition) throw new Error(`操作検証が失敗しました: ${key}`);
    results.push({ key, passed: true });
  };
  try {
    for (const [name, viewport] of Object.entries(project.viewports)) {
      const page = await browser.newPage({
        viewport,
        locale: project.locale,
        timezoneId: project.timezone,
      });
      const open = async (id, args = '') => {
        await page.goto(
          `${project.storybookUrl}/iframe.html?id=${id}&args=${encodeURIComponent(args)}`,
        );
        const button = page.locator('#storybook-root button:visible').first();
        await button.waitFor();
        return button;
      };
      const escapePopup = async () => {
        const popup = page.getByRole('listbox');
        await popup.waitFor();
        await popup.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        await popup.press('Escape');
        await popup.waitFor({ state: 'hidden' });
      };
      let target = await open('ui-button--default');
      await target.evaluate((element) => {
        element.dataset.clicks = '0';
        element.addEventListener('click', () => {
          element.dataset.clicks = String(Number(element.dataset.clicks) + 1);
        });
      });
      await target.focus();
      await page.keyboard.press('Space');
      verify(
        `${name}/button-keyboard`,
        (await target.getAttribute('data-clicks')) === '1',
      );
      verify(
        `${name}/button-focus-ring`,
        await target.evaluate(
          (element) =>
            getComputedStyle(element).outlineStyle !== 'none' &&
            Number.parseFloat(getComputedStyle(element).outlineWidth) >= 2,
        ),
      );
      target = await open('ui-button--default', 'disabled:true');
      verify(`${name}/button-disabled`, await target.isDisabled());
      target = await open('ui-button--default', 'loading:true');
      verify(
        `${name}/button-loading`,
        (await target.isDisabled()) &&
          (await target.textContent()).includes('Loading'),
      );
      target = await open('ui-select--default');
      await target.focus();
      await target.press('ArrowDown');
      verify(
        `${name}/select-opens-by-keyboard`,
        (await target.getAttribute('aria-expanded')) === 'true',
      );
      await page.getByRole('listbox').waitFor();
      await page.keyboard.press('Home');
      await page.keyboard.press('Enter');
      await page.waitForFunction(() =>
        document
          .querySelector('#storybook-root [role="combobox"]')
          ?.textContent?.includes('クトゥルフ神話TRPG'),
      );
      verify(
        `${name}/select-chooses-by-keyboard`,
        (await target.textContent()).includes('クトゥルフ神話TRPG'),
      );
      target = await open('ui-select--default', 'multiple:true');
      for (const label of [
        'クトゥルフ神話TRPG 第7版',
        'ダンジョンズ＆ドラゴンズ 5版',
      ]) {
        await target.click();
        await page.getByRole('option', { name: label, exact: true }).click();
        await escapePopup();
      }
      await target.click();
      verify(
        `${name}/select-multiple`,
        (await page.getByRole('option', { selected: true }).count()) === 2,
      );
      await escapePopup();
      await page
        .locator(
          '#storybook-root button[role="combobox"][aria-expanded="false"]:visible',
        )
        .waitFor();
      verify(
        `${name}/select-escape`,
        (await target.getAttribute('aria-expanded')) === 'false',
      );
      target = await open('ui-select--default', 'disabled:true');
      verify(`${name}/select-disabled`, await target.isDisabled());
      await page.close();
    }
    const context = await browser.newContext({
      locale: project.locale,
      timezoneId: project.timezone,
    });
    try {
      if (
        project.components.some((component) => component.name === 'IconButton')
      )
        results.push(...(await verifyIconButton(context, project)));
      if (project.components.some((component) => component.name === 'Badge'))
        results.push(...(await verifyBadge(context, project)));
    } finally {
      await context.close();
    }
    if (
      stableJson(results.map((test) => test.key).sort()) !==
      stableJson(expectedBehaviorKeys(project))
    )
      throw new Error('実装の操作・表示検証が不足または重複しています。');
  } finally {
    await browser.close();
  }
  const output = join(root, 'tools/openpencil/captures');
  await mkdir(output, { recursive: true });
  await writeFile(
    join(output, 'behavior.json'),
    stableJson({ schemaVersion: 1, results }),
  );
  process.stdout.write(`実装の操作・表示を確認しました: ${results.length}件\n`);
  return results;
};

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
  await verifyBehavior({
    root,
    project: JSON.parse(
      await readFile(
        join(root, 'docs/designs/openpencil/project.json'),
        'utf8',
      ),
    ),
  });
}
