import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * 日程確定ページのPage Object
 */
export class ScheduleConfirmPage extends BasePage {
  readonly pageTitle: Locator;
  readonly backLink: Locator;
  readonly calendarTitle: Locator;
  readonly emptyConfirmedMessage: Locator;
  readonly emptyRecommendationMessage: Locator;
  readonly confirmButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);

    const panel = page.getByRole('region', {
      name: '日程を確定する',
      exact: true,
    });
    this.pageTitle = panel.getByRole('heading', {
      level: 1,
      name: '日程を確定する',
      exact: true,
    });
    this.backLink = panel.getByRole('link', {
      name: 'セッション詳細に戻る',
      exact: true,
    });
    this.calendarTitle = page.getByRole('heading', {
      level: 2,
      name: '日程確定カレンダー',
      exact: true,
    });
    this.emptyConfirmedMessage = page.getByText(
      '日程がまだ選択されていません。',
      { exact: true },
    );
    this.emptyRecommendationMessage = page.getByText(
      'スケジュールが不足しています',
    );
    const actionBar = page.getByRole('region', { name: '選択内容と操作' });
    this.confirmButton = actionBar.getByRole('button', {
      name: '日程を確定',
      exact: true,
    });
    this.successMessage = actionBar.getByText('確定日程を保存しました。', {
      exact: true,
    });
  }

  /** 日程確定ページに遷移 */
  async goto(sessionId: string) {
    await this.navigate(`/sessions/${sessionId}/schedule/confirm`);
  }

  /** 日程を確定する */
  async confirm() {
    await this.confirmButton.click();
  }
}
