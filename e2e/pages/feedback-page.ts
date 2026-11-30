import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * フィードバック一覧ページのPage Object
 */
export class FeedbackPage extends BasePage {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly newPostButton: Locator;
  readonly categoryOptions: Locator;
  readonly feedbackCards: Locator;
  readonly sortOptions: Locator;
  readonly loadMoreButton: Locator;
  readonly resultCount: Locator;

  constructor(page: Page) {
    super(page);

    const results = page.getByRole('region', {
      name: 'みんなのフィードバック',
      exact: true,
    });
    this.heading = results.getByRole('heading', {
      level: 1,
      name: 'みんなのフィードバック',
    });
    this.searchInput = results.getByRole('searchbox', {
      name: 'フィードバックを検索',
    });
    this.newPostButton = page.getByRole('button', { name: /新規投稿/ });
    this.categoryOptions = page
      .getByRole('radiogroup', { name: '種類' })
      .getByRole('radio');
    this.feedbackCards = results.getByTestId('feedback-card');
    this.sortOptions = results.getByRole('group', { name: '並び替え' });
    this.loadMoreButton = page.getByRole('button', { name: 'もっと見る' });
    this.resultCount = results.getByText(/^\d+件$/);
  }

  async goto() {
    await this.navigate('/feedback');
  }

  /** 最初のフィードバックカードの投票ボタンを取得 */
  getVoteButton(cardIndex = 0) {
    return this.feedbackCards
      .nth(cardIndex)
      .getByRole('button', { name: /投票/ });
  }

  /** フィードバックカードのタイトルリンクを取得 */
  getCardLink(cardIndex = 0) {
    return this.feedbackCards.nth(cardIndex).getByRole('link');
  }

  /** 最初のフィードバックカードをクリックして詳細に遷移 */
  async clickCard(index = 0) {
    await this.getCardLink(index).click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}
