import type { Locator, Page } from '@playwright/test';
import { escapeRegExp } from '../fixtures/ddt';

export interface CategoryTableRow {
  idText: string;
  id: number;
  name: string;
}

export interface ParsedRgbColor {
  r: number;
  g: number;
  b: number;
  raw: string;
}

export interface AdminCategoryPageOptions {
  adminBaseUrl: string;
  loginHeading: string;
  sidebarCategoryTabText: string;
  categorySectionHeading: string;
  categoryInputPlaceholder: string;
  addButtonText: string;
  deleteButtonText: string;
}

/**
 * Page Object for EShop Web Admin (:5174) — Login & Category Management tab (`activeTab === 'categories'`).
 * Derived directly from `../eshop-sut/frontend-admin/src/App.jsx` (lines 188–335).
 * Contains zero hardcoded test input values or oracle expectations.
 */
export class AdminCategoryPage {
  readonly page: Page;
  readonly opts: AdminCategoryPageOptions;

  // Login screen locators
  readonly loginHeading: Locator;
  readonly loginEmailInput: Locator;
  readonly loginPasswordInput: Locator;
  readonly loginButton: Locator;

  // Authenticated shell & Category tab locators
  readonly brandHeading: Locator;
  readonly categoryNavItem: Locator;
  readonly sectionHeading: Locator;
  readonly sectionContainer: Locator;
  readonly categoryForm: Locator;
  readonly nameInput: Locator;
  readonly addButton: Locator;
  readonly table: Locator;
  readonly tableRows: Locator;

  constructor(page: Page, opts: AdminCategoryPageOptions) {
    this.page = page;
    this.opts = opts;

    this.loginHeading = page.getByRole('heading', { name: opts.loginHeading, exact: true });
    this.loginEmailInput = page.getByPlaceholder('Email', { exact: true });
    this.loginPasswordInput = page.getByPlaceholder('Password', { exact: true });
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });

    this.brandHeading = page.getByRole('heading', { name: 'EShop Admin', exact: true });
    this.categoryNavItem = page
      .getByRole('listitem')
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(opts.sidebarCategoryTabText)}\\s*$`) });

    this.sectionHeading = page.getByRole('heading', {
      name: opts.categorySectionHeading,
      exact: true,
    });
    // Exact parent <div> of <h2>Quản lý Danh mục</h2> (excludes left sidebar)
    this.sectionContainer = this.sectionHeading.locator('..');
    this.categoryForm = this.sectionContainer.locator('form');
    this.nameInput = this.categoryForm.getByPlaceholder(opts.categoryInputPlaceholder, {
      exact: true,
    });
    this.addButton = this.categoryForm.getByRole('button', {
      name: opts.addButtonText,
      exact: true,
    });
    this.table = this.sectionContainer.getByRole('table');
    this.tableRows = this.table.locator('tbody tr');
  }

  async gotoWithToken(jwtToken: string): Promise<void> {
    await this.page.addInitScript((tok: string) => {
      window.localStorage.setItem('adminToken', tok);
    }, jwtToken);
    await this.page.goto(this.opts.adminBaseUrl);
  }

  async gotoUnauthenticated(): Promise<void> {
    await this.page.addInitScript(() => {
      window.localStorage.removeItem('adminToken');
    });
    await this.page.goto(this.opts.adminBaseUrl);
  }

  async openCategoryTab(): Promise<void> {
    await this.categoryNavItem.click();
  }

  async fillAndSubmitNewCategory(name: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.addButton.click();
  }

  rowById(id: number): Locator {
    const exactIdRe = new RegExp(`^\\s*#${id}\\s*$`);
    return this.tableRows.filter({
      has: this.page.locator('td:first-child', { hasText: exactIdRe }),
    });
  }

  deleteButtonForRowId(id: number): Locator {
    return this.rowById(id).getByRole('button', {
      name: this.opts.deleteButtonText,
      exact: true,
    });
  }

  firstDeleteButton(): Locator {
    return this.tableRows
      .first()
      .getByRole('button', { name: this.opts.deleteButtonText, exact: true });
  }

  requiredAsteriskLabel(): Locator {
    return this.categoryForm.locator('label').filter({ hasText: /\*/ });
  }

  emptyStateGraphics(): Locator {
    return this.sectionContainer.locator('svg, img');
  }

  emptyStateMessage(pattern: RegExp): Locator {
    return this.sectionContainer.getByText(pattern);
  }

  async readTableRows(): Promise<CategoryTableRow[]> {
    return this.tableRows.evaluateAll((rows) =>
      rows.map((tr) => {
        const cells = tr.querySelectorAll('td');
        const idText = (cells[0]?.textContent ?? '').trim();
        const numericId = Number(idText.replace(/^#/, ''));
        const name = cells[1]?.textContent ?? '';
        return {
          idText,
          id: Number.isFinite(numericId) ? numericId : -1,
          name,
        };
      })
    );
  }

  async readBackgroundColor(target: Locator): Promise<ParsedRgbColor> {
    return target.evaluate((el) => {
      const raw = window.getComputedStyle(el).backgroundColor;
      const m = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
      if (!m) {
        return { r: 0, g: 0, b: 0, raw };
      }
      return {
        r: Number(m[1]),
        g: Number(m[2]),
        b: Number(m[3]),
        raw,
      };
    });
  }
}
