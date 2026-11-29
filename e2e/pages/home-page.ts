import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * ホームダッシュボードのPage Object
 */
export class HomePage extends BasePage {
  readonly welcomeMessage: Locator;
  readonly upcomingSessionsHeading: Locator;
  readonly newScenariosHeading: Locator;
  readonly viewAllSessionsLink: Locator;

  constructor(page: Page) {
    super(page);

    this.welcomeMessage = page.getByText(/ようこそ/);
    this.upcomingSessionsHeading = page.getByRole('heading', {
      name: '予定されているセッション',
    });
    this.newScenariosHeading = page.getByRole('heading', {
      name: '新着おすすめシナリオ',
    });
    // 「新着おすすめシナリオ」にも同じ名前のリンクがあるので、セクションで絞る
    this.viewAllSessionsLink = page
      .getByRole('region', { name: '予定されているセッション' })
      .getByRole('link', { name: 'すべて見る' });
  }

  async goto() {
    await this.navigate('/home');
  }
}
