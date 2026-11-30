import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * フィードバック詳細ページのPage Object
 */
export class FeedbackDetailPage extends BasePage {
  readonly backButton: Locator;
  readonly heading: Locator;
  readonly categoryBadge: Locator;
  readonly statusBadge: Locator;
  readonly voteButton: Locator;
  readonly voteCount: Locator;
  readonly description: Locator;
  readonly commentSection: Locator;
  readonly commentInput: Locator;
  readonly commentSubmitButton: Locator;
  readonly commentList: Locator;

  constructor(page: Page) {
    super(page);

    const detail = page.getByRole('region', {
      name: 'フィードバック詳細',
      exact: true,
    });
    this.backButton = detail.getByRole('link', { name: '戻る' });
    this.heading = detail.getByRole('heading', { level: 1 });
    this.categoryBadge = detail.locator('[class*="categoryBadge"]').first();
    this.statusBadge = detail.locator('[class*="statusBadge"]').first();
    this.voteButton = detail.getByRole('button', { name: /投票/ });
    // 投票数は投票ボタン内の aria-live span（PandaCSSアトミッククラスのため class 一致は使わない）
    this.voteCount = this.voteButton.locator('[aria-live="polite"]');
    this.description = detail.locator('[class*="detailBody"]');
    this.commentSection = detail
      .getByRole('region')
      .filter({ hasText: 'コメント' });
    this.commentInput = detail.getByPlaceholder(/議論に参加/);
    this.commentSubmitButton = detail.getByRole('button', {
      name: 'コメントする',
    });
    this.commentList = detail.locator('[class*="commentList"]');
  }

  async goto(feedbackId: string) {
    await this.navigate(`/feedback/${feedbackId}`);
  }

  /** 投票ボタンのaria-pressed状態を取得 */
  async isVoted() {
    return (await this.voteButton.getAttribute('aria-pressed')) === 'true';
  }

  /** 投票数をnumberとして取得 */
  async getVoteCountValue() {
    const text = await this.voteCount.textContent();
    return Number.parseInt(text ?? '0', 10);
  }
}
