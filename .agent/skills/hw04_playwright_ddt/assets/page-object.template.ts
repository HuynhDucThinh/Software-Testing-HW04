/**
 * Page Object Template — HW04 Playwright DDT Skill (v2.1)
 *
 * Rules:
 * 1. Inspect the real JSX component in ../eshop-sut/frontend-web or frontend-admin first.
 * 2. Bind locators to explicit accessible roles, form labels, or placeholders — NEVER use
 *    fragile positional `.locator('input').first()` or `.getByRole('button').first()`.
 * 3. Keep Page Objects 100% free of test input values, oracle assertions, and unused dead methods.
 * 4. For React SPA flows keeping state in memory (`CartContext`), navigate via SPA links/buttons
 *    and wait for the destination heading to render before returning — never `page.goto()` mid-flow.
 * 5. Guard `addInitScript` JWT seeding with `sessionStorage` so app-initiated `logout()` is respected.
 */
import type { Locator, Page } from '@playwright/test';

export class FeaturePageObjectTemplate {
  readonly page: Page;
  readonly pageHeading: Locator;
  readonly emptyStateHeading: Locator;
  readonly primaryField: Locator;
  readonly submitButton: Locator;
  readonly navSectionLink: Locator;
  readonly listItems: Locator;
  readonly statusBanner: Locator;

  constructor(page: Page) {
    this.page = page;
    // Replace labels/names below with exact strings passed from `DATA.assumptions`:
    this.pageHeading = page.getByRole('heading', { name: '<EXACT_HEADING_FROM_JSX>', exact: true });
    this.emptyStateHeading = page.getByRole('heading', {
      name: '<EXACT_EMPTY_HEADING_FROM_JSX>',
      exact: true,
    });
    this.primaryField = page.getByLabel('<EXACT_LABEL_FROM_JSX>');
    this.submitButton = page.getByRole('button', { name: '<EXACT_BUTTON_TEXT_FROM_JSX>', exact: true });
    this.navSectionLink = page.getByRole('link', { name: '<EXACT_NAV_LINK_FROM_JSX>', exact: true });
    this.listItems = page.locator('main table tbody tr');
    this.statusBanner = page.getByRole('status');
  }

  async goto(routePath: string): Promise<void> {
    await this.page.goto(routePath);
  }

  async gotoWithToken(jwtToken: string, routePath: string, storageKey = 'token'): Promise<void> {
    await this.page.addInitScript(
      ({ key, tok }: { key: string; tok: string }) => {
        const flag = `__hw04_seeded_${key}`;
        if (!window.sessionStorage.getItem(flag)) {
          window.localStorage.setItem(key, tok);
          window.sessionStorage.setItem(flag, '1');
        }
      },
      { key: storageKey, tok: jwtToken }
    );
    await this.page.goto(routePath);
  }

  /**
   * SPA transition helper: click an in-app Router `<Link>` and wait for the destination view
   * (`pageHeading` or `emptyStateHeading`) to render BEFORE callers invoke `.count()` / `.isVisible()`.
   */
  async openSectionViaSpa(): Promise<void> {
    await this.navSectionLink.click();
    await this.pageHeading.or(this.emptyStateHeading).waitFor({ state: 'visible' });
  }

  async fillPrimaryField(value: string): Promise<void> {
    await this.primaryField.fill(value);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
  }
}
