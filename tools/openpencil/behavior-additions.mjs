import assert from 'node:assert/strict';

/** 親のbehavior.mjsでは既存のcontextを渡して呼び出す。 */
export const verifyIconButton = async (context, project) => {
  const results = [];
  for (const [viewportName, viewport] of Object.entries(project.viewports)) {
    for (const state of ['default', 'disabled', 'loading']) {
      const page = await context.newPage();
      try {
        await page.setViewportSize(viewport);
        const url = new URL('/iframe.html', project.storybookUrl);
        url.searchParams.set('id', 'ui-iconbutton--default');
        url.searchParams.set('viewMode', 'story');
        url.searchParams.set(
          'args',
          `variant:solid;status:primary;size:md;disabled:!${state === 'disabled'};loading:!${state === 'loading'}`,
        );
        await page.goto(url.href, { waitUntil: 'domcontentloaded' });
        const button = page.locator('#storybook-root button').first();
        await button.waitFor({ state: 'visible' });
        assert.equal(await button.isDisabled(), state !== 'default');
        assert.equal(
          await button.getAttribute('aria-label'),
          state === 'loading' ? 'Loading...' : 'Like',
        );
        await button.evaluate((node) => {
          node.dataset.clicks = '0';
          node.addEventListener('click', () => {
            node.dataset.clicks = String(Number(node.dataset.clicks) + 1);
          });
        });
        if (state === 'default') {
          await button.focus();
          await page.keyboard.press('Enter');
          await page.keyboard.press('Space');
          assert.equal(await button.getAttribute('data-clicks'), '2');
        } else {
          await button.evaluate((node) => node.click());
          assert.equal(await button.getAttribute('data-clicks'), '0');
        }
        assert.equal(await button.locator('svg').count(), 1);
        results.push({
          key: `IconButton/${state}/${viewportName}`,
          passed: true,
          disabled: state !== 'default',
          accessibleName: state === 'loading' ? 'Loading...' : 'Like',
          verification:
            state === 'default'
              ? 'EnterとSpaceでclick発火'
              : '無効状態ではclick不発',
        });
      } finally {
        await page.close();
      }
    }
  }
  return results;
};

/** 非操作Badgeはvariant・文字・dotのDOM表示を検証する。 */
export const verifyBadge = async (context, project) => {
  const component = project.components.find((item) => item.name === 'Badge');
  const results = [];
  for (const [viewportName, viewport] of Object.entries(project.viewports)) {
    for (const sample of component.captures) {
      const page = await context.newPage();
      try {
        await page.setViewportSize(viewport);
        const url = new URL('/iframe.html', project.storybookUrl);
        url.searchParams.set('id', sample.storyId);
        const label = sample.args.showDot
          ? '更新された日本語の状態表示'
          : '状態';
        url.searchParams.set(
          'args',
          `variant:${sample.args.variant};showDot:!${sample.args.showDot};children:${label}`,
        );
        await page.goto(url.href, { waitUntil: 'domcontentloaded' });
        const target = page.getByTestId('badge');
        await target.waitFor();
        // URL引数は日本語文字列を除外するため、Storybookの通常のProps更新イベントを使う。
        await page.waitForFunction(
          () => typeof window.__STORYBOOK_ADDONS_CHANNEL__?.emit === 'function',
        );
        await page.evaluate(
          ({ storyId, args }) => {
            window.__STORYBOOK_ADDONS_CHANNEL__.emit('updateStoryArgs', {
              storyId,
              updatedArgs: args,
            });
          },
          {
            storyId: sample.storyId,
            args: { ...sample.args, children: label },
          },
        );
        await page.waitForFunction(
          (value) =>
            document.querySelector('[data-testid="badge"]')?.textContent ===
            value,
          label,
        );
        assert.equal(await target.textContent(), label);
        assert.equal(await target.getAttribute('role'), null);
        assert.equal(
          await target.evaluate((element) => element.tagName),
          'SPAN',
        );
        assert.equal(
          await target.getByTestId('pill-dot').count(),
          sample.args.showDot ? 1 : 0,
        );
        results.push({
          key: `Badge/${sample.id}/${viewportName}`,
          passed: true,
          label,
          showDot: sample.args.showDot,
        });
      } finally {
        await page.close();
      }
    }
  }
  return results;
};

/** 記録を減らして成功扱いしないため、必要な検証キーを明示する。 */
export const expectedBehaviorKeys = (project) => {
  const existing = [
    'button-keyboard',
    'button-focus-ring',
    'button-disabled',
    'button-loading',
    'select-opens-by-keyboard',
    'select-chooses-by-keyboard',
    'select-multiple',
    'select-escape',
    'select-disabled',
  ];
  const keys = [];
  for (const viewport of Object.keys(project.viewports)) {
    keys.push(...existing.map((key) => `${viewport}/${key}`));
    if (project.components.some((component) => component.name === 'IconButton'))
      keys.push(
        ...['default', 'disabled', 'loading'].map(
          (state) => `IconButton/${state}/${viewport}`,
        ),
      );
    const badge = project.components.find(
      (component) => component.name === 'Badge',
    );
    if (badge)
      keys.push(
        ...badge.captures.map((sample) => `Badge/${sample.id}/${viewport}`),
      );
  }
  return keys.sort();
};
