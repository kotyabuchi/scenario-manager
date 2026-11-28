import { BasePage } from './base-page';

import type { Locator, Page } from '@playwright/test';

/**
 * セッション作成ページのPage Object
 */
export class SessionNewPage extends BasePage {
  readonly sessionNameInput: Locator;
  readonly sessionDescriptionTextarea: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);
    // ストリーミング中は Suspense の差し込み前の隠し要素（body 直下の div[hidden]）にも
    // 同じフォームが一時的に残るので、表示中の main の中に絞る。
    const main = page.getByRole('main');
    this.sessionNameInput = main.locator('#sessionName');
    this.sessionDescriptionTextarea = main.locator('#sessionDescription');
    this.submitButton = main.getByRole('button', { name: 'セッションを作成' });
  }

  async goto() {
    await this.navigate('/sessions/new');
  }

  /** 必須フィールドのみ入力する */
  async fillMinimum(name: string, description: string) {
    await this.sessionNameInput.fill(name);
    await this.sessionDescriptionTextarea.fill(description);
  }

  async submit() {
    await this.submitButton.click();
  }
}
