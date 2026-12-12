/**
 * Page Object Template — HW04 Playwright DDT Skill (v1)
 *
 * Rules:
 * 1. Inspect the real JSX component in ../eshop-sut/frontend-web or frontend-admin first.
 * 2. Bind locators to explicit accessible roles, form labels, or placeholders — NEVER use
 *    fragile positional `.locator('input').first()` or `.getByRole('button').first()`.
 * 3. Keep Page Objects 100% free of test input values and oracle assertions.
 * 4. Never call `page.waitForTimeout()` or swallow errors with empty `catch {}`.
 */
import type { Locator, Page } from '@playwright/test';

export class FeaturePageObjectTemplate {
  readonly page: Page;
  readonly pageHeading: Locator;
  readonly primaryField: Locator;
  readonly submitButton: Locator;
  readonly statusBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    // Replace labels/names below with exact strings from SUT JSX source:
    this.pageHeading = page.getByRole('heading', { name: '<EXACT_HEADING_FROM_JSX>' });
    this.primaryField = page.getByLabel('<EXACT_LABEL_FROM_JSX>');
    this.submitButton = page.getByRole('button', { name: '<EXACT_BUTTON_TEXT_FROM_JSX>' });
    this.statusBanner = page.getByRole('status');
  }

  async goto(routePath: string): Promise<void> {
    await this.page.goto(routePath);
  }

  async fillPrimaryField(value: string): Promise<void> {
    await this.primaryField.fill(value);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
