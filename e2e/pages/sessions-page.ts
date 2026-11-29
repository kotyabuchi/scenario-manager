import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * セッション一覧ページのPage Object
 */
export class SessionsPage extends BasePage {
  readonly listPane: Locator;
  readonly detailPane: Locator;

  // 公開募集のコンテンツ
  readonly recruitmentCards: Locator;
  readonly resultCount: Locator;
  readonly sortGroup: Locator;
  readonly emptyMessage: Locator;
  private readonly filters: Locator;
  private readonly filterButton: Locator;
  private readonly filterSheet: Locator;

  // LoginPrompt
  readonly loginPromptText: Locator;

  constructor(page: Page) {
    super(page);

    this.listPane = page.getByRole('region', {
      name: 'セッション一覧',
      exact: true,
    });
    this.detailPane = page.getByRole('region', {
      name: 'セッション詳細',
      exact: true,
    });

    this.recruitmentCards = this.listPane.getByRole('article');
    this.resultCount = this.listPane
      .locator('[aria-live="polite"]')
      .and(this.listPane.getByText(/^\d+件$/))
      .filter({ visible: true });
    this.sortGroup = this.listPane.getByRole('radiogroup', {
      name: '並び替え',
      exact: true,
    });
    this.emptyMessage = this.listPane.getByRole('heading', {
      name: '条件に合う募集はありません',
      exact: true,
    });
    this.filterButton = this.listPane
      .getByRole('button', { name: /^絞り込み/ })
      .filter({ visible: true });
    this.filterSheet = page.getByRole('dialog', {
      name: '絞り込み',
      exact: true,
    });
    this.filters = this.listPane
      .getByRole('region', { name: '絞り込み', exact: true })
      .or(this.filterSheet)
      .filter({ visible: true });

    // LoginPrompt
    this.loginPromptText = page.getByText(/ログインが必要です/);
  }

  /** 公開募集一覧に遷移 */
  async goto() {
    await this.navigate('/recruitments');
  }

  /** 個人の一覧または履歴に遷移 */
  async gotoPersonal(view: 'upcoming' | 'history') {
    await this.navigate(view === 'history' ? '/sessions/history' : '/sessions');
  }

  /** 常設パネルかシートでキーワードを確定する */
  async search(keyword: string) {
    await this.filters.or(this.filterButton).waitFor({ state: 'visible' });
    const shouldOpenSheet = await this.filterButton.isVisible();
    if (shouldOpenSheet) await this.filterButton.click();

    const input = this.filters.getByRole('searchbox', {
      name: 'キーワード',
      exact: true,
    });
    await input.fill(keyword);
    await input.press('Enter');

    if (shouldOpenSheet) {
      await this.filterSheet
        .getByRole('button', { name: /^\d+件を表示$/ })
        .click();
      await this.filterSheet.waitFor({ state: 'hidden' });
    }
  }
}
