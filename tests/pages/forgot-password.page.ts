import type { Locator, Page } from '@playwright/test';

export interface Html5ValidationState {
  valid: boolean;
  valueMissing: boolean;
  typeMismatch: boolean;
  validationMessage: string;
}

/**
 * Page Object for EShop Web Forgot Password & Reset Password page (/forgot-password).
 * Selectors derived directly from `../eshop-sut/frontend-web/src/pages/ForgotPassword.jsx`.
 * Contains zero hardcoded test data or expected oracle assertions.
 */
export class ForgotPasswordPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly formCard: Locator;

  // Step 1 controls
  readonly emailInput: Locator;
  readonly getOtpButton: Locator;

  // Step 2 controls
  readonly otpBanner: Locator;
  readonly otpInput: Locator;
  readonly newPasswordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly resetPasswordButton: Locator;
  readonly backToStep1Button: Locator;

  constructor(page: Page, formHeading = 'Quên Mật Khẩu', otpBannerPrefix = 'Mã OTP của bạn là:') {
    this.page = page;
    this.heading = page.getByRole('heading', { name: formHeading, exact: true });
    // Exact parent card <div> of <h2>Quên Mật Khẩu</h2> (excludes top navbar)
    this.formCard = this.heading.locator('..');

    // Labels in ForgotPassword.jsx lack htmlFor attributes, so bind each input to its sibling label container
    this.emailInput = this.formCard
      .locator('form > div', { has: page.locator('label', { hasText: 'Nhập Email của bạn' }) })
      .locator('input');
    this.getOtpButton = this.formCard.getByRole('button', { name: 'Lấy mã OTP', exact: true });

    // Chỉ khớp hộp thông báo xanh (tiền tố lấy từ assumptions), không khớp nhãn ô nhập 'Mã OTP (4 số)'
    this.otpBanner = this.formCard.locator('form > div').filter({ hasText: otpBannerPrefix });
    this.otpInput = this.formCard
      .locator('form > div', { has: page.locator('label', { hasText: /Mã OTP/i }) })
      .locator('input');
    this.newPasswordInput = this.formCard
      .locator('form > div', { has: page.locator('label', { hasText: /^Mật khẩu mới$/ }) })
      .locator('input');
    this.confirmPasswordInput = this.formCard
      .locator('form > div', { has: page.locator('label', { hasText: /Xác nhận mật khẩu/i }) })
      .locator('input');
    this.resetPasswordButton = this.formCard.getByRole('button', {
      name: 'Đặt lại mật khẩu',
      exact: true,
    });
    this.backToStep1Button = this.formCard.getByRole('button', { name: /←\s*Quay lại/ });
  }

  async goto(routePath: string): Promise<void> {
    await this.page.goto(routePath);
  }

  async requestOtp(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.getOtpButton.click();
  }

  async fillStep2AndSubmit(
    otp: string,
    newPassword: string,
    confirmPassword?: string
  ): Promise<{ confirmFieldPresent: boolean }> {
    await this.otpInput.fill(otp);
    await this.newPasswordInput.fill(newPassword);

    const confirmFieldPresent = (await this.confirmPasswordInput.count()) > 0;
    if (confirmFieldPresent && confirmPassword !== undefined) {
      await this.confirmPasswordInput.fill(confirmPassword);
    }

    await this.resetPasswordButton.click();
    return { confirmFieldPresent };
  }

  async readValidationState(input: Locator): Promise<Html5ValidationState> {
    return input.evaluate((el) => {
      const inp = el as HTMLInputElement;
      return {
        valid: inp.validity.valid,
        valueMissing: inp.validity.valueMissing,
        typeMismatch: inp.validity.typeMismatch,
        validationMessage: inp.validationMessage,
      };
    });
  }

  stepIndicator(pattern: RegExp): Locator {
    return this.formCard.getByText(pattern);
  }

  backToLoginControl(pattern: RegExp): Locator {
    return this.formCard.locator('a, button').filter({ hasText: pattern });
  }

  async extractDisplayedOtp(bannerPrefix: string): Promise<string> {
    const text = (await this.otpBanner.innerText()).trim();
    const idx = text.indexOf(bannerPrefix);
    const tail = idx >= 0 ? text.slice(idx + bannerPrefix.length).trim() : text;
    const match = tail.match(/\S+/);
    return match ? match[0] : '';
  }
}
