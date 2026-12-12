import type { Locator, Page } from '@playwright/test';

/**
 * Page Object for EShop Web Login page (/login).
 * Selectors derived directly from `../eshop-sut/frontend-web/src/pages/Login.jsx`.
 */
export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly forgotPasswordLink: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page
      .locator('form > div', { has: page.locator('label', { hasText: 'Username' }) })
      .locator('input');
    this.passwordInput = page
      .locator('form > div', { has: page.locator('label', { hasText: 'Mật khẩu' }) })
      .locator('input');
    this.forgotPasswordLink = page.getByRole('link', { name: 'Quên mật khẩu?' });
    this.signInButton = page.getByRole('button', { name: 'Sign In', exact: true });
  }

  async goto(routePath = '/login'): Promise<void> {
    await this.page.goto(routePath);
  }
}
