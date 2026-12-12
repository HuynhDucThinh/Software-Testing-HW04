import type { Locator, Page } from '@playwright/test';
import { escapeRegExp } from '../fixtures/ddt';

export interface ParsedRgbColor {
  r: number;
  g: number;
  b: number;
  raw: string;
}

export interface CartRowSnapshot {
  name: string;
  priceText: string;
  quantityText: string;
  subtotalText: string;
}

export interface ShopCheckoutPageOptions {
  webBaseUrl: string;
  routeHome: string;
  routeLogin: string;
  routeCart: string;
  routeCheckout: string;
  navbarCartLinkText: string;
  navbarLogoutButtonText: string;
  homeAddToCartButtonText: string;
  cartHeadingText: string;
  cartEmptyHeadingText: string;
  cartProceedCheckoutButtonText: string;
  checkoutHeadingText: string;
  checkoutTotalLabelText: string;
  checkoutSummaryTotalPrefix: string;
  checkoutCouponPlaceholder: string;
  checkoutApplyCouponButtonText: string;
  checkoutConfirmButtonText: string;
  checkoutSuccessHeadingText: string;
  checkoutBackHomeButtonText: string;
  addressFieldKeywords: string[];
}

/**
 * Page Object for EShop Web User (:5173) — Home (`/`), Cart (`/cart`), and Checkout (`/checkout`).
 * Selectors derived directly from `../eshop-sut/frontend-web/src/{App,pages/Home,pages/Cart,pages/Checkout}.jsx`.
 * Navigating from Home -> Cart -> Checkout uses SPA links/buttons so React in-memory `CartContext` is preserved.
 * Contains zero hardcoded test input values or oracle expectations.
 */
export class ShopCheckoutPage {
  readonly page: Page;
  readonly opts: ShopCheckoutPageOptions;

  // Header navigation (`App.jsx` lines 19–38)
  readonly header: Locator;
  readonly navbarCartLink: Locator;
  readonly navbarLogoutButton: Locator;

  // Cart page (`Cart.jsx` lines 20–77)
  readonly cartHeading: Locator;
  readonly cartEmptyHeading: Locator;
  readonly cartTableRows: Locator;
  readonly proceedCheckoutButton: Locator;

  // Checkout page (`Checkout.jsx` lines 68–149)
  readonly checkoutHeading: Locator;
  readonly checkoutCard: Locator;
  readonly productListItems: Locator;
  readonly editableTotalSection: Locator;
  readonly editableTotalInput: Locator;
  readonly couponInput: Locator;
  readonly applyCouponButton: Locator;
  readonly couponErrorParagraph: Locator;
  readonly summaryTotalSpan: Locator;
  readonly confirmCheckoutButton: Locator;
  readonly successHeading: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page, opts: ShopCheckoutPageOptions) {
    this.page = page;
    this.opts = opts;

    this.header = page.locator('header');
    this.navbarCartLink = this.header.getByRole('link', {
      name: opts.navbarCartLinkText,
      exact: true,
    });
    this.navbarLogoutButton = this.header.getByRole('button', {
      name: opts.navbarLogoutButtonText,
      exact: true,
    });

    this.cartHeading = page.getByRole('heading', {
      name: opts.cartHeadingText,
      exact: true,
    });
    this.cartEmptyHeading = page.getByRole('heading', {
      name: opts.cartEmptyHeadingText,
      exact: true,
    });
    this.cartTableRows = page.locator('main table tbody tr');
    this.proceedCheckoutButton = page.getByRole('button', {
      name: opts.cartProceedCheckoutButtonText,
      exact: true,
    });

    this.checkoutHeading = page.getByRole('heading', {
      name: opts.checkoutHeadingText,
      exact: true,
    });
    // Exact parent card `<div class="max-w-lg mx-auto bg-white p-6 ...">` of `<h2>Xác Nhận Đơn Hàng</h2>`
    this.checkoutCard = this.checkoutHeading.locator('..');
    this.productListItems = this.checkoutCard.locator('ul > li');

    this.editableTotalSection = page
      .locator('label', { hasText: opts.checkoutTotalLabelText })
      .locator('..');
    this.editableTotalInput = this.editableTotalSection.locator('input');

    this.couponInput = this.checkoutCard.getByPlaceholder(opts.checkoutCouponPlaceholder, {
      exact: true,
    });
    this.applyCouponButton = this.checkoutCard.getByRole('button', {
      name: opts.checkoutApplyCouponButtonText,
      exact: true,
    });
    this.couponErrorParagraph = this.couponInput.locator('../..').locator('p.text-red-600');

    this.summaryTotalSpan = this.checkoutCard.locator('span', {
      hasText: opts.checkoutSummaryTotalPrefix,
    });
    this.confirmCheckoutButton = page.getByRole('button', {
      name: opts.checkoutConfirmButtonText,
      exact: true,
    });

    this.successHeading = page.getByRole('heading', {
      name: opts.checkoutSuccessHeadingText,
      exact: true,
    });
    this.backHomeButton = page.getByRole('button', {
      name: opts.checkoutBackHomeButtonText,
      exact: true,
    });
  }

  /**
   * Seed JWT token into `localStorage.token` guarded by `sessionStorage` so subsequent
   * UI logouts (`localStorage.removeItem('token')`) or reloads are never overwritten.
   */
  async gotoWithToken(jwtToken: string, routePath = this.opts.routeHome): Promise<void> {
    await this.page.addInitScript((tok: string) => {
      if (!window.sessionStorage.getItem('__hw04_web_token_seeded')) {
        window.localStorage.setItem('token', tok);
        window.sessionStorage.setItem('__hw04_web_token_seeded', '1');
      }
    }, jwtToken);
    await this.page.goto(routePath);
  }

  /**
   * Unique `"Thêm vào giỏ"` button for a product card on Home (`/`), scoped via its sibling `<Link to="/product/:id">`.
   */
  addToCartButtonForProductId(productId: number): Locator {
    return this.page
      .locator(`a[href="/product/${productId}"]`)
      .locator('..')
      .getByRole('button', {
        name: this.opts.homeAddToCartButtonText,
        exact: true,
      });
  }

  /**
   * Locate any shipping-address input or textarea inside the Checkout form card matching configured keywords.
   */
  shippingAddressInput(): Locator {
    const kwPattern = new RegExp(
      this.opts.addressFieldKeywords.map(escapeRegExp).join('|'),
      'i'
    );
    return this.checkoutCard
      .locator('div, label')
      .filter({ hasText: kwPattern })
      .locator('input, textarea');
  }

  async readCartRows(): Promise<CartRowSnapshot[]> {
    return this.cartTableRows.evaluateAll((rows) =>
      rows.map((tr) => {
        const cells = tr.querySelectorAll('td');
        return {
          name: (cells[0]?.textContent ?? '').trim(),
          priceText: (cells[1]?.textContent ?? '').trim(),
          quantityText: (cells[2]?.textContent ?? '').trim(),
          subtotalText: (cells[3]?.textContent ?? '').trim(),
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
