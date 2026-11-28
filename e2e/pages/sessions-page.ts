import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * セッション一覧ページのPage Object
 */
export class SessionsPage extends BasePage {
  readonly listPane: Locator;
  readonly detailPane: Locator;

  // 公開募集のコンテンツ
  readonly sessionCards: Locator;
  readonly resultCount: Locator;
  readonly sortTrigger: Locator;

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

    // 募集詳細へのリンクはULIDで始まる。
    this.sessionCards = this.listPane.locator('a[href^="/recruitments/0"]');
    // レスポンシブ重複（可視/不可視の2要素）に備え可視要素に限定
    this.resultCount = this.listPane
      .getByText(/\d+件の募集/)
      .filter({ visible: true });
    this.sortTrigger = this.listPane.getByRole('combobox', {
      name: '並び替え',
      exact: true,
    });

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

  /** ソートオプションを選択（ArkUI Select経由） */
  async selectSort(label: string) {
    await this.sortTrigger.click();
    await this.page
      .locator('[data-scope="select"][data-part="item"]')
      .filter({ hasText: label })
      .click();
  }
}
