import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

import { FeedbackDetailPage } from '../pages/feedback-detail-page';
import { FeedbackPage } from '../pages/feedback-page';

/**
 * フィードバック詳細ページのE2Eテスト（認証必須）
 */
test.describe('フィードバック詳細', () => {
  let detailPage: FeedbackDetailPage;
  let selectedTitle: string;

  test.beforeEach(async ({ page }) => {
    // 一覧から最初のカードをクリックして詳細に遷移
    const listPage = new FeedbackPage(page);
    await listPage.goto();
    await expect(listPage.resultCount).toBeVisible();

    const card = listPage.getCardLink();
    await expect(card).toBeVisible();
    selectedTitle = (await card.innerText()).trim();
    expect(selectedTitle).not.toBe('');
    await listPage.clickCard(0);

    detailPage = new FeedbackDetailPage(page);
  });

  test(
    '戻るボタンが表示される',
    {
      tag: [
        '@case:legacy-feedback-detail-shell',
        '@variant:back-visible',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.backLink).toHaveCount(1);
      await expect(detailPage.backLink).toBeVisible();
    },
  );

  test(
    'タイトルが表示される',
    {
      tag: [
        '@case:legacy-feedback-detail-header',
        '@variant:title',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.heading).toBeVisible();
      await expect(detailPage.heading).toHaveText(selectedTitle);
    },
  );

  test(
    '投票ボタンが表示される',
    {
      tag: [
        '@case:legacy-feedback-detail-header',
        '@variant:vote-button',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.voteButton).toBeVisible();
    },
  );

  test(
    '投票数が0以上の数値で表示される',
    {
      tag: [
        '@case:legacy-feedback-detail-header',
        '@variant:vote-count',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.voteCount).toBeVisible();
      await expect(detailPage.voteCount).toHaveText(/^\d+$/);
      const count = await detailPage.getVoteCountValue();
      expect(count).toBeGreaterThanOrEqual(0);
    },
  );

  test(
    'コメント入力フォームが表示される',
    {
      tag: [
        '@case:legacy-feedback-detail-comment',
        '@variant:comment-input',
        '@binding:main',
      ],
    },
    async () => {
      await expect(detailPage.commentInput).toBeVisible();
    },
  );

  test(
    '戻るボタンで一覧に戻れる',
    {
      tag: [
        '@case:legacy-feedback-detail-shell',
        '@variant:back-navigation',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      await detailPage.backLink.click();
      await expect(page).toHaveURL(/\/feedback$/);
    },
  );

  test(
    'アクセシビリティ違反がない',
    {
      tag: [
        '@case:legacy-feedback-detail-shell',
        '@variant:accessibility',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      await expect(detailPage.heading).toBeVisible();
      const results = await new AxeBuilder({ page })
        .include('header')
        .include('main')
        .disableRules(['color-contrast'])
        .analyze();
      expect(results.violations).toEqual([]);
    },
  );
});

test.describe('フィードバック一覧の投票', () => {
  test(
    '一覧カードに投票ボタンが表示される',
    {
      tag: [
        '@case:legacy-feedback-list-vote-button',
        '@variant:list-vote-button-visible',
        '@binding:main',
      ],
    },
    async ({ page }) => {
      const listPage = new FeedbackPage(page);
      await listPage.goto();
      await expect(listPage.resultCount).toBeVisible();

      const link = listPage.getCardLinkForLegacySeed();
      await expect(link).toBeVisible();
      const card = listPage.feedbackCards.filter({
        has: page.getByRole('link', {
          name: await link.innerText(),
          exact: true,
        }),
      });
      await expect(card.getByRole('button', { name: /投票/ })).toBeVisible();
    },
  );
});

/**
 * 投票を切り替えるテストは、どれも同じ E2E ユーザーで先頭の投稿に投票する。
 * 並列（fullyParallel・PC とスマホの両プロジェクト）で走ると互いの投票を打ち消し合うので、
 * まとめて直列にし、PC だけで流す。
 */
test.describe('投票の切り替え（直列・PC のみ）', () => {
  test.describe.configure({ mode: 'serial' });
  test.skip(
    ({ isMobile }) => isMobile,
    'PC とスマホが同じ E2E ユーザーで同じ投稿の投票を同時に切り替えると競合する',
  );

  test.describe('フィードバック投票', () => {
    let detailPage: FeedbackDetailPage;

    test.beforeEach(async ({ page }) => {
      const listPage = new FeedbackPage(page);
      await listPage.goto();
      await expect(listPage.resultCount).toBeVisible();

      const count = await listPage.feedbackCards.count();
      if (count === 0) {
        test.skip();
        return;
      }
      await listPage.clickCard(0);
      detailPage = new FeedbackDetailPage(page);
    });

    test('投票→取り消しで元の数に戻る', async ({ page }) => {
      const initialCount = await detailPage.getVoteCountValue();
      const initialVoted = await detailPage.isVoted();

      // 投票（または取り消し）
      await detailPage.voteButton.click();

      // 楽観的更新で即座に反映される
      if (initialVoted) {
        // 取り消し: カウント -1
        await expect(detailPage.voteCount).toHaveText(
          String(Math.max(initialCount - 1, 0)),
        );
      } else {
        // 投票: カウント +1
        await expect(detailPage.voteCount).toHaveText(String(initialCount + 1));
      }

      // サーバー反映を待つ
      await page.waitForLoadState('domcontentloaded');

      // 逆操作で元に戻す
      await detailPage.voteButton.click();
      await expect(detailPage.voteCount).toHaveText(String(initialCount));
    });

    test('投票数が負にならない', async ({ page }) => {
      // 既に投票済みなら取り消してから確認
      const initialVoted = await detailPage.isVoted();
      if (initialVoted) {
        await detailPage.voteButton.click();
        await page.waitForLoadState('domcontentloaded');
      }

      // 現在0票の状態で表示を確認
      const count = await detailPage.getVoteCountValue();
      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('投票するとaria-pressedが切り替わる', async () => {
      const before = await detailPage.isVoted();
      await detailPage.voteButton.click();

      // aria-pressed が反転する
      await expect(detailPage.voteButton).toHaveAttribute(
        'aria-pressed',
        String(!before),
      );
    });

    // FIXME: 共有フィードバックの投票状態を複数テストが変異させるため、リロード永続検証が
    // 先行テストの残留状態と競合し不安定。テスト毎の新規フィードバック or DBリセット
    // （Docker+seed 分離基盤）導入後に test() へ戻す（Issue #28）。
    test.fixme(
      '投票後にページリロードしても状態が保持される',
      async ({ page }) => {
        // 「状態」= ユーザー自身の投票状態(aria-pressed)。グローバルな投票数は他ユーザーの
        // 投票で変動し得るため、per-userで決定論的な aria-pressed の永続性を検証する。
        const initialVoted = await detailPage.isVoted();

        // 投票状態をトグル
        await detailPage.voteButton.click();
        await expect(detailPage.voteButton).toHaveAttribute(
          'aria-pressed',
          String(!initialVoted),
        );

        // リロードしても反転後の状態が保持される
        await page.reload();
        await page.waitForLoadState('domcontentloaded');
        detailPage = new FeedbackDetailPage(page);
        await expect(detailPage.voteButton).toHaveAttribute(
          'aria-pressed',
          String(!initialVoted),
        );

        // 元に戻す（クリーンアップ）
        await detailPage.voteButton.click();
        await expect(detailPage.voteButton).toHaveAttribute(
          'aria-pressed',
          String(initialVoted),
        );
      },
    );
  });

  test.describe('フィードバック一覧の投票', () => {
    let listPage: FeedbackPage;

    test.beforeEach(async ({ page }) => {
      listPage = new FeedbackPage(page);
      await listPage.goto();
      await expect(listPage.resultCount).toBeVisible();

      const count = await listPage.feedbackCards.count();
      if (count === 0) {
        test.skip();
      }
    });

    test('一覧で投票→取り消ししてもカウントが負にならない', async ({
      page,
    }) => {
      const href = await listPage.getCardLink().getAttribute('href');
      const card = listPage.feedbackCards.filter({
        has: page.locator(`a[href=${JSON.stringify(href)}]`),
      });
      const voteButton = card.getByRole('button', { name: /投票/ });
      const voteCount = voteButton.locator('[aria-live="polite"]');

      const initialPressed = await voteButton.getAttribute('aria-pressed');
      const togglePressed = initialPressed === 'true' ? 'false' : 'true';

      // 投票or取り消し。一覧の再取得まで終わってから次の操作をする
      await voteButton.click();
      await expect(voteButton).toHaveAttribute('aria-pressed', togglePressed);
      await expect(voteButton).toBeEnabled();
      const afterCount = Number.parseInt(
        (await voteCount.textContent()) ?? '0',
        10,
      );
      expect(afterCount).toBeGreaterThanOrEqual(0);

      // 元に戻す
      await voteButton.click();
      await expect(voteButton).toHaveAttribute(
        'aria-pressed',
        initialPressed ?? 'false',
      );
      await expect(voteButton).toBeEnabled();
      // 件数は他の利用者の投票でも動くので、元の値との一致は見ない
      const restoredCount = Number.parseInt(
        (await voteCount.textContent()) ?? '0',
        10,
      );
      expect(restoredCount).toBeGreaterThanOrEqual(0);
    });
  });
});
