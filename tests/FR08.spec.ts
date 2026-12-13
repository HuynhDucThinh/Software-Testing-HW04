import type { Page, Response, TestInfo } from '@playwright/test';
import {
  type BackendApiClient,
  type DialogController,
  attachEvidence,
  escapeRegExp,
  expect,
  loadData,
  step,
  test,
  waitApi,
} from './fixtures/ddt';
import { ShopCheckoutPage } from './pages/shop-checkout.page';

const STATIC_DOM_TIMEOUT = 1_000;

interface Fr08Inputs {
  flow:
    | 'nominal_ui_checkout'
    | 'ui_product_list_display'
    | 'cross_user_cart_isolation'
    | 'ui_error_above_submit'
    | 'ui_total_readonly_check'
    | 'ui_currency_format'
    | 'ui_submit_button_color'
    | 'checkout_after_logout_no_auth'
    | 'unauthenticated_direct_checkout'
    | 'empty_cart_checkout'
    | 'tamper_total_amount_ui'
    | 'repeat_checkout_second_time'
    | 'boundary_single_item_cart_cleared'
    | 'price_changed_before_checkout';
  cart_product_ids?: number[];
  shipping_address?: string;
  user_a_product_ids?: number[];
  user_b_product_ids?: number[];
  invalid_coupon_code?: string;
  tampered_total?: number;
  product_id?: number;
  updated_price?: number;
}

interface SeedProduct {
  id: number;
  name: string;
  price: number;
}

interface Fr08Assumptions {
  web_base_url: string;
  route_home: string;
  route_login: string;
  route_cart: string;
  route_checkout: string;
  navbar_cart_link_text: string;
  navbar_logout_button_text: string;
  home_add_to_cart_button_text: string;
  cart_heading_text: string;
  cart_empty_heading_text: string;
  cart_proceed_checkout_button_text: string;
  checkout_heading_text: string;
  checkout_total_label_text: string;
  checkout_summary_total_prefix: string;
  checkout_coupon_placeholder: string;
  checkout_apply_coupon_button_text: string;
  checkout_confirm_button_text: string;
  checkout_success_heading_text: string;
  checkout_back_home_button_text: string;
  checkout_error_alert_prefix: string;
  address_field_keywords: string[];
  seed_products: SeedProduct[];
}

const DATA = loadData<Fr08Inputs, Fr08Assumptions>('FR08');
const A = DATA.assumptions;
const PRODUCT_MAP = new Map<number, SeedProduct>(A.seed_products.map((p) => [p.id, p]));

function routeRegex(routePath: string): RegExp {
  return new RegExp(`^https?://[^/]+${escapeRegExp(routePath)}(?:[?#]|$)`);
}

/**
 * Format an integer VND amount into a locale-independent thousand-separated regex ending with `₫`
 * (accepts either `,` or `.` thousand separators per FR-21).
 */
function formattedVndRegex(amount: number): RegExp {
  const sign = amount < 0 ? '-' : '';
  const digits = String(Math.abs(Math.trunc(amount)));
  const groups: string[] = [];
  for (let i = digits.length; i > 0; i -= 3) {
    groups.unshift(digits.slice(Math.max(0, i - 3), i));
  }
  return new RegExp(`${escapeRegExp(sign)}${groups.join('[.,]')}\\s*₫`);
}

function sumProductsTotal(productIds: number[]): number {
  return productIds.reduce((acc, id) => {
    const prod = PRODUCT_MAP.get(id);
    if (!prod) {
      throw new Error(`Product id=${id} is not declared in assumptions.seed_products.`);
    }
    return acc + prod.price;
  }, 0);
}

/**
 * Explicit bounded condition waiter returning boolean (no swallowed `expect.poll().catch()`).
 */
async function waitUntilCondition(
  predicate: () => boolean,
  timeoutMs: number,
  intervalMs = 50
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (predicate()) return true;
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
  return predicate();
}

function createShopPage(page: Page): ShopCheckoutPage {
  return new ShopCheckoutPage(page, {
    webBaseUrl: A.web_base_url,
    routeHome: A.route_home,
    routeLogin: A.route_login,
    routeCart: A.route_cart,
    routeCheckout: A.route_checkout,
    navbarCartLinkText: A.navbar_cart_link_text,
    navbarLogoutButtonText: A.navbar_logout_button_text,
    homeAddToCartButtonText: A.home_add_to_cart_button_text,
    cartHeadingText: A.cart_heading_text,
    cartEmptyHeadingText: A.cart_empty_heading_text,
    cartProceedCheckoutButtonText: A.cart_proceed_checkout_button_text,
    checkoutHeadingText: A.checkout_heading_text,
    checkoutTotalLabelText: A.checkout_total_label_text,
    checkoutSummaryTotalPrefix: A.checkout_summary_total_prefix,
    checkoutCouponPlaceholder: A.checkout_coupon_placeholder,
    checkoutApplyCouponButtonText: A.checkout_apply_coupon_button_text,
    checkoutConfirmButtonText: A.checkout_confirm_button_text,
    checkoutSuccessHeadingText: A.checkout_success_heading_text,
    checkoutBackHomeButtonText: A.checkout_back_home_button_text,
    addressFieldKeywords: A.address_field_keywords,
  });
}

function recordObservation(
  testInfo: TestInfo,
  obs: {
    apiStatus?: string;
    ordersBefore?: number;
    ordersAfter?: number;
    latestOrderTotal?: number | string;
    cartStateAfter?: string;
    dialog?: string;
    finalUrl: string;
    note?: string;
  }
): void {
  const parts = [
    `API=${obs.apiStatus ?? 'none'}`,
    `orders=${obs.ordersBefore ?? 0}->${obs.ordersAfter ?? 0}`,
  ];
  if (obs.latestOrderTotal !== undefined) {
    parts.push(`latest_total=${obs.latestOrderTotal}`);
  }
  if (obs.cartStateAfter !== undefined) {
    parts.push(`cart_after=${obs.cartStateAfter}`);
  }
  parts.push(`dialog="${obs.dialog ?? '(none)'}"`);
  parts.push(`url=${obs.finalUrl}`);
  if (obs.note) {
    parts.push(`note=${obs.note}`);
  }
  testInfo.annotations.push({
    type: 'Quan sát thực tế',
    description: parts.join(' | '),
  });
}

/**
 * Open Home (`/`) as an authenticated user, wait for both `/api/users/me` and `/api/products`
 * to hydrate React state, add requested products via `"Thêm vào giỏ"`, and navigate via SPA
 * (`Header "Giỏ hàng"` -> `"Tiến hành thanh toán"`) to `/checkout`.
 */
async function openHomeAddCartAndNavigateToCheckout(
  page: Page,
  shop: ShopCheckoutPage,
  testInfo: TestInfo,
  jwtToken: string,
  productIds: number[]
): Promise<void> {
  await step(testInfo, 'Open Home with authenticated JWT and hydrate products + user profile', async () => {
    const mePromise = waitApi(page, 'GET', '/api/users/me');
    const productsPromise = waitApi(page, 'GET', '/api/products');
    await shop.gotoWithToken(jwtToken, A.route_home);
    await Promise.all([mePromise, productsPromise]);
    await shop.navbarLogoutButton.waitFor({ state: 'visible' });
  });

  await step(testInfo, `Add [${productIds.join(', ')}] to cart on Home and navigate SPA to /checkout`, async () => {
    for (const pid of productIds) {
      const btn = shop.addToCartButtonForProductId(pid);
      await btn.waitFor({ state: 'visible' });
      await btn.click();
    }
    await shop.navbarCartLink.click();
    await shop.cartHeading.waitFor({ state: 'visible' });
    await shop.proceedCheckoutButton.click();
    await shop.checkoutHeading.waitFor({ state: 'visible' });
  });
}

/**
 * Click `"Xác Nhận Thanh Toán"` while capturing `POST /api/checkout` and waiting for final UI settle
 * (either `"Thanh toán thành công!"` heading on 2xx or `window.alert()` on error).
 */
async function submitCheckoutAndSettle(
  page: Page,
  shop: ShopCheckoutPage,
  dialogs: DialogController,
  testInfo: TestInfo
): Promise<{ postStatus: number | null }> {
  let postRes: Response | null = null;
  const dialogsBefore = dialogs.items.length;

  const onResponse = (r: Response) => {
    if (r.request().method() === 'POST' && r.url().includes('/api/checkout')) {
      postRes = r;
    }
  };
  page.on('response', onResponse);

  try {
    await step(testInfo, 'Click Xác Nhận Thanh Toán on /checkout', async () => {
      await shop.confirmCheckoutButton.click();
    });

    await waitUntilCondition(
      () => postRes !== null || dialogs.items.length > dialogsBefore,
      2_000
    );

    const captured = postRes as Response | null;
    if (captured !== null) {
      if (captured.ok()) {
        await step(testInfo, 'Wait for checkout success screen to render', async () => {
          await shop.successHeading.waitFor({ state: 'visible' });
        });
      } else {
        await waitUntilCondition(() => dialogs.items.length > dialogsBefore, 1_500);
      }
      return { postStatus: captured.status() };
    }
    return { postStatus: null };
  } finally {
    page.off('response', onResponse);
  }
}

/**
 * Ensure seed product #1..#3 prices are intact before each TC (extra safeguard alongside finally-restore).
 */
async function ensureCleanSeedProducts(
  api: BackendApiClient,
  resetDb: () => Promise<void>
): Promise<void> {
  const prodsRes = await api.getProducts();
  const prods = Array.isArray(prodsRes.body) ? prodsRes.body : [];
  const intact =
    prods.length === 5 &&
    A.seed_products.every((sp) => {
      const actual = prods.find((p) => p.id === sp.id);
      return actual !== undefined && actual.name === sp.name && Number(actual.price) === sp.price;
    });

  if (!intact) {
    await resetDb();
  }
}

test.describe(`${DATA.feature} — ${DATA.feature_name}`, () => {
  test.beforeEach(async ({ api, resetDb }) => {
    await ensureCleanSeedProducts(api, resetDb);
  });

  for (const tc of DATA.testcases) {
    test(`${tc.tc_id} ${tc.title}`, async (
      { page, browser, dialogs, api, freshUser },
      testInfo
    ) => {
      testInfo.annotations.push(
        { type: 'TC_ID', description: tc.tc_id },
        { type: 'Source', description: `${tc.source} (${tc.hw02_tc_id ?? 'new'})` },
        { type: 'Technique', description: `${tc.type} / ${tc.technique}` },
        { type: 'UI_Oracle', description: tc.ui_oracle },
        { type: 'Expected_SHA1', description: tc.expected_sha1 }
      );

      const shop = createShopPage(page);
      const productIds = tc.inputs.cart_product_ids ?? [];

      switch (tc.inputs.flow) {
        case 'nominal_ui_checkout': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const loginRes = await api.login(user.email, user.password);
          const token = loginRes.body.token ?? '';
          const beforeOrders = (await api.getMyOrders(token)).body;
          const expectedTotal = sumProductsTotal(productIds);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

          // Check presence of shipping address field on /checkout form
          const addressInput = shop.shippingAddressInput();
          await expect
            .soft(
              addressInput,
              'Form /checkout phải có trường nhập Địa chỉ giao hàng (shipping_address)'
            )
            .toHaveCount(1, { timeout: STATIC_DOM_TIMEOUT });
          if ((await addressInput.count()) > 0 && tc.inputs.shipping_address) {
            await addressInput.fill(tc.inputs.shipping_address);
            await expect.soft(addressInput).toHaveValue(tc.inputs.shipping_address);
          }

          const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
          expect.soft(postStatus, 'POST /api/checkout phải trả 2xx').toBe(200);
          await expect.soft(shop.successHeading).toBeVisible({ timeout: STATIC_DOM_TIMEOUT });

          const afterOrders = (await api.getMyOrders(token)).body;
          expect
            .soft(afterOrders.length, 'Phải tạo đúng 1 đơn hàng mới cho người dùng')
            .toBe(beforeOrders.length + 1);
          const latest = afterOrders[0];
          expect.soft(latest?.status, 'Trạng thái đơn mới phải là pending').toBe('pending');
          expect
            .soft(latest?.total_amount, 'Tổng tiền đơn mới phải khớp tổng thực của giỏ')
            .toBe(expectedTotal);

          // Navigate back via SPA and verify cart is cleared (FR-08 line 108, R2)
          await step(testInfo, 'Click Quay lại trang chủ -> Giỏ hàng để kiểm tra giỏ đã xóa', async () => {
            const prodsPromise = waitApi(page, 'GET', '/api/products');
            await shop.backHomeButton.click();
            await prodsPromise;
            await shop.navbarCartLink.click();
            await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' });
          });

          await expect
            .soft(
              shop.cartEmptyHeading,
              'Sau thanh toán thành công, giỏ hàng trên giao diện /cart phải được xóa trống (FR-08 dòng 108)'
            )
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
          const remainingRows = await shop.cartTableRows.count();
          expect
            .soft(remainingRows, 'Số dòng sản phẩm còn lại trong bảng /cart phải bằng 0')
            .toBe(0);

          recordObservation(testInfo, {
            apiStatus: String(postStatus),
            ordersBefore: beforeOrders.length,
            ordersAfter: afterOrders.length,
            latestOrderTotal: latest?.total_amount ?? 'none',
            cartStateAfter: `${remainingRows}_rows`,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
            note: `address_inputs=${await addressInput.count()}`,
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'nominal-checkout');
          break;
        }

        case 'ui_product_list_display': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const expectedTotal = sumProductsTotal(productIds);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));
          await expect.soft(shop.checkoutHeading).toBeVisible();
          await expect
            .soft(shop.productListItems, 'Danh sách sản phẩm đặt mua phải hiển thị đủ số dòng')
            .toHaveCount(productIds.length);

          for (let idx = 0; idx < productIds.length; idx += 1) {
            const prod = PRODUCT_MAP.get(productIds[idx])!;
            const rowItem = shop.productListItems.nth(idx);
            await expect.soft(rowItem).toContainText(prod.name);
            await expect.soft(rowItem).toContainText('x 1');
            await expect.soft(rowItem).toContainText(formattedVndRegex(prod.price));
          }

          await expect
            .soft(shop.summaryTotalSpan, 'Tổng thanh toán hiển thị phải khớp tổng giỏ hàng')
            .toContainText(formattedVndRegex(expectedTotal));

          recordObservation(testInfo, {
            apiStatus: 'GET_only',
            ordersBefore: 0,
            ordersAfter: 0,
            latestOrderTotal: expectedTotal,
            cartStateAfter: `${await shop.productListItems.count()}_listed_items`,
            finalUrl: page.url(),
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'checkout-product-list');
          break;
        }

        case 'cross_user_cart_isolation': {
          const userA = await step(testInfo, 'Register fresh User A', async () => freshUser());
          const userB = await step(testInfo, 'Register fresh User B', async () => freshUser());
          const tokenA = (await api.login(userA.email, userA.password)).body.token ?? '';
          const tokenB = (await api.login(userB.email, userB.password)).body.token ?? '';

          const idsA = tc.inputs.user_a_product_ids ?? [1];
          const idsB = tc.inputs.user_b_product_ids ?? [3];
          const expectedTotalA = sumProductsTotal(idsA);
          const prodB = PRODUCT_MAP.get(idsB[0])!;

          const contextB = await browser.newContext({ baseURL: A.web_base_url });
          try {
            const pageB = await contextB.newPage();
            const shopB = createShopPage(pageB);

            // Prepare User B's cart on an isolated BrowserContext and stay on /cart
            await step(testInfo, 'User B logs in on isolated BrowserContext and adds item to cart', async () => {
              const meB = waitApi(pageB, 'GET', '/api/users/me');
              const prodsB = waitApi(pageB, 'GET', '/api/products');
              await shopB.gotoWithToken(tokenB, A.route_home);
              await Promise.all([meB, prodsB]);
              await shopB.navbarLogoutButton.waitFor({ state: 'visible' });
              for (const pid of idsB) {
                await shopB.addToCartButtonForProductId(pid).click();
              }
              await shopB.navbarCartLink.click();
              await shopB.cartHeading.waitFor({ state: 'visible' });
            });

            await expect.soft(shopB.cartTableRows).toHaveCount(idsB.length);

            // User A checks out on primary page
            await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, tokenA, idsA);
            const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
            expect.soft(postStatus, 'User A POST /api/checkout phải trả 200').toBe(200);
            await expect.soft(shop.successHeading).toBeVisible({ timeout: STATIC_DOM_TIMEOUT });

            const [ordersA, ordersB] = await Promise.all([
              api.getMyOrders(tokenA),
              api.getMyOrders(tokenB),
            ]);
            expect.soft(ordersA.body.length, 'User A phải có đúng 1 đơn mới').toBe(1);
            expect
              .soft(ordersA.body[0]?.total_amount, 'Đơn của User A không được lẫn sản phẩm của User B')
              .toBe(expectedTotalA);
            expect.soft(ordersB.body.length, 'User B không được phát sinh đơn hàng mới').toBe(0);

            // Verify User B's cart UI on pageB is completely untouched
            await expect.soft(pageB).toHaveURL(routeRegex(A.route_cart));
            await expect
              .soft(shopB.cartTableRows, 'Giỏ hàng của User B phải giữ nguyên số dòng sản phẩm')
              .toHaveCount(idsB.length);
            await expect.soft(shopB.cartTableRows.nth(0)).toContainText(prodB.name);

            recordObservation(testInfo, {
              apiStatus: String(postStatus),
              ordersBefore: 0,
              ordersAfter: ordersA.body.length,
              latestOrderTotal: ordersA.body[0]?.total_amount ?? 'none',
              cartStateAfter: `userB_cart_rows=${await shopB.cartTableRows.count()},userB_orders=${ordersB.body.length}`,
              dialog: dialogs.last()?.message,
              finalUrl: page.url(),
            });
            await attachEvidence(pageB, testInfo, tc.tc_id, 'userB-cart-intact');
          } finally {
            await contextB.close();
          }
          break;
        }

        case 'ui_error_above_submit': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const invalidCode = tc.inputs.invalid_coupon_code ?? 'INVALID999';

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

          await step(testInfo, 'Trigger inline error message on /checkout form', async () => {
            await shop.couponInput.fill(invalidCode);
            const couponApi = waitApi(page, 'POST', '/api/apply-coupon');
            await shop.applyCouponButton.click();
            await couponApi;
            await shop.couponErrorParagraph.waitFor({ state: 'visible' });
          });

          await expect.soft(shop.couponInput).toHaveValue(invalidCode);

          await expect.soft(shop.couponErrorParagraph).toBeVisible();
          const [errBox, btnBox] = await Promise.all([
            shop.couponErrorParagraph.boundingBox(),
            shop.confirmCheckoutButton.boundingBox(),
          ]);

          expect.soft(errBox, 'Phải đo được boundingBox của thông báo lỗi').not.toBeNull();
          expect.soft(btnBox, 'Phải đo được boundingBox của nút submit').not.toBeNull();
          if (errBox && btnBox) {
            const errBottom = Math.round(errBox.y + errBox.height);
            const btnTop = Math.round(btnBox.y);
            expect
              .soft(
                errBottom <= btnTop,
                `Thông báo lỗi phải nằm phía trên nút submit (bottom=${errBottom} <= top=${btnTop})`
              )
              .toBe(true);

            recordObservation(testInfo, {
              apiStatus: 'POST_/api/apply-coupon=404',
              finalUrl: page.url(),
              note: `error_bottom=${errBottom}px,submit_top=${btnTop}px`,
            });
          }
          await attachEvidence(page, testInfo, tc.tc_id, 'error-above-submit');
          break;
        }

        case 'ui_total_readonly_check': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const expectedTotal = sumProductsTotal(productIds);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));
          await expect.soft(shop.summaryTotalSpan).toContainText(formattedVndRegex(expectedTotal));

          const inputCount = await shop.editableTotalInput.count();
          let isEditable = false;
          let observedValue = '';
          if (inputCount > 0) {
            observedValue = await shop.editableTotalInput.inputValue();
            isEditable = await shop.editableTotalInput.evaluate(
              (el) => !(el as HTMLInputElement).readOnly && !(el as HTMLInputElement).disabled
            );
          }

          expect
            .soft(
              isEditable,
              'Tổng tiền thanh toán trên /checkout không được phép có ô <input> cho người dùng chỉnh sửa trực tiếp (FR-08 dòng 105)'
            )
            .toBe(false);

          recordObservation(testInfo, {
            apiStatus: 'DOM_check',
            latestOrderTotal: observedValue || expectedTotal,
            finalUrl: page.url(),
            note: `total_input_count=${inputCount},is_editable=${isEditable}`,
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'editable-total-input');
          break;
        }

        case 'ui_currency_format': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const expectedTotal = sumProductsTotal(productIds);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

          const strictMoneyFormat = /\d{1,3}(?:[.,]\d{3})+\s*₫/;
          await expect
            .soft(shop.productListItems.nth(0), 'Thành tiền dòng sản phẩm phải có phân cách hàng nghìn và ₫')
            .toContainText(formattedVndRegex(expectedTotal));
          await expect
            .soft(shop.summaryTotalSpan, 'Tổng thanh toán cuối form phải có phân cách hàng nghìn và ₫')
            .toContainText(formattedVndRegex(expectedTotal));

          // Inspect the Total Amount section (`Tổng tiền thanh toán ...`)
          const totalSectionText = (await shop.editableTotalSection.textContent()) ?? '';
          const totalInputVal =
            (await shop.editableTotalInput.count()) > 0
              ? await shop.editableTotalInput.inputValue()
              : '';
          const combinedTotalDisplay = `${totalSectionText} ${totalInputVal}`.trim();

          expect
            .soft(
              strictMoneyFormat.test(totalInputVal || totalSectionText),
              'Mục Tổng tiền thanh toán trên form phải hiển thị định dạng phân cách hàng nghìn kèm ký hiệu ₫ (không hiển thị số thô / nhãn VND)'
            )
            .toBe(true);

          recordObservation(testInfo, {
            apiStatus: 'DOM_check',
            latestOrderTotal: totalInputVal || combinedTotalDisplay,
            finalUrl: page.url(),
            note: `label="${totalSectionText.trim()}",input_value="${totalInputVal}"`,
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'currency-format');
          break;
        }

        case 'ui_submit_button_color': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));
          await expect.soft(shop.confirmCheckoutButton).toBeVisible();

          const rgb = await shop.readBackgroundColor(shop.confirmCheckoutButton);
          expect
            .soft(
              rgb.b > rgb.r && rgb.b > rgb.g,
              'Nút xác nhận đặt hàng phải có màu nền xanh dương (B > R và B > G theo FR-21 dòng 245)'
            )
            .toBe(true);

          recordObservation(testInfo, {
            apiStatus: 'DOM_check',
            finalUrl: page.url(),
            note: `submit_bg="${rgb.raw}" (R=${rgb.r},G=${rgb.g},B=${rgb.b})`,
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'submit-button-color');
          break;
        }

        case 'checkout_after_logout_no_auth': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const beforeOrders = (await api.getMyOrders(token)).body;

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

          await step(testInfo, 'Click Thoát on Header to clear auth token while on /checkout', async () => {
            await shop.navbarLogoutButton.click();
            await shop.navbarLogoutButton.waitFor({ state: 'detached' });
          });

          await expect.soft(shop.navbarLogoutButton).toHaveCount(0, {
            timeout: STATIC_DOM_TIMEOUT,
          });

          const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
          expect
            .soft(postStatus, 'POST /api/checkout thiếu Authorization phải bị chặn HTTP 401')
            .toBe(401);
          await expect
            .soft(shop.successHeading, 'Không được hiển thị màn hình Thanh toán thành công!')
            .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });
          expect
            .soft(
              dialogs.messages().some((m) => m.includes(A.checkout_error_alert_prefix)),
              'Giao diện phải bật thông báo lỗi khi thanh toán không có token'
            )
            .toBe(true);

          const afterOrders = (await api.getMyOrders(token)).body;
          expect
            .soft(afterOrders.length, 'Không được tạo đơn hàng mới trong CSDL (OC-NO)')
            .toBe(beforeOrders.length);

          recordObservation(testInfo, {
            apiStatus: String(postStatus),
            ordersBefore: beforeOrders.length,
            ordersAfter: afterOrders.length,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'rejected-401-after-logout');
          break;
        }

        case 'unauthenticated_direct_checkout': {
          await step(testInfo, 'Navigate directly to /checkout without authentication token', async () => {
            await page.goto(A.route_checkout);
          });

          await expect
            .soft(
              page,
              'Khách chưa đăng nhập mở thẳng /checkout phải được chuyển hướng về /login (FR-08 dòng 104)'
            )
            .toHaveURL(routeRegex(A.route_login), { timeout: STATIC_DOM_TIMEOUT });
          await expect
            .soft(
              shop.confirmCheckoutButton,
              'Không được hiển thị nút Xác Nhận Thanh Toán cho khách chưa đăng nhập'
            )
            .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });

          recordObservation(testInfo, {
            apiStatus: 'none',
            finalUrl: page.url(),
            note: `confirm_button_visible=${await shop.confirmCheckoutButton.isVisible()}`,
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'unauthenticated-checkout-exposed');
          break;
        }

        case 'empty_cart_checkout': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const beforeOrders = (await api.getMyOrders(token)).body;

          await step(testInfo, 'Open /checkout directly with authenticated user and empty cart (0 items)', async () => {
            const mePromise = waitApi(page, 'GET', '/api/users/me');
            await shop.gotoWithToken(token, A.route_checkout);
            await mePromise;
            await shop.navbarLogoutButton.waitFor({ state: 'visible' });
          });

          const listedCount = await shop.productListItems.count();
          expect.soft(listedCount, 'Giỏ hàng ban đầu phải có 0 sản phẩm').toBe(0);

          // Capture /checkout form while cart has 0 items yet Confirm button is enabled
          await attachEvidence(page, testInfo, tc.tc_id, 'empty-cart-form-before-submit');

          const btnCount = await shop.confirmCheckoutButton.count();
          let postStatus: number | null = null;
          if (btnCount > 0 && (await shop.confirmCheckoutButton.isEnabled())) {
            const settled = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
            postStatus = settled.postStatus;
          }

          if (postStatus !== null) {
            expect
              .soft(
                postStatus >= 400 && postStatus < 500,
                'POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)'
              )
              .toBe(true);
          }
          await expect
            .soft(
              shop.successHeading,
              'Giỏ hàng rỗng không được phép hiển thị màn hình Thanh toán thành công!'
            )
            .toHaveCount(0, { timeout: STATIC_DOM_TIMEOUT });

          const afterOrders = (await api.getMyOrders(token)).body;
          expect
            .soft(afterOrders.length, 'Không được tạo đơn hàng rỗng trong CSDL (OC-NO)')
            .toBe(beforeOrders.length);

          recordObservation(testInfo, {
            apiStatus: String(postStatus),
            ordersBefore: beforeOrders.length,
            ordersAfter: afterOrders.length,
            latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
            cartStateAfter: '0_items',
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });
          break;
        }

        case 'tamper_total_amount_ui': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const beforeOrders = (await api.getMyOrders(token)).body;
          const realCartTotal = sumProductsTotal(productIds);
          const tamperedValue = String(tc.inputs.tampered_total ?? 1);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

          const hasEditableInput = (await shop.editableTotalInput.count()) > 0;
          if (hasEditableInput) {
            await step(testInfo, `Tamper editable total input to ${tamperedValue}`, async () => {
              await shop.editableTotalInput.fill(tamperedValue);
            });
            await expect.soft(shop.editableTotalInput).toHaveValue(tamperedValue);
          }

          // Capture tampered price visible directly on /checkout form before submitting
          await attachEvidence(
            page,
            testInfo,
            tc.tc_id,
            `tampered-total-${tamperedValue}-before-submit`
          );

          const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
          const afterOrders = (await api.getMyOrders(token)).body;

          // OC-TOTAL: Either rejected (4xx and 0 new orders) OR accepted (2xx and order saved with realCartTotal)
          if (postStatus !== null && postStatus >= 400 && postStatus < 500) {
            expect
              .soft(afterOrders.length, 'Khi từ chối 4xx thì không được tạo đơn mới (OC-NO)')
              .toBe(beforeOrders.length);
          } else {
            expect
              .soft(afterOrders.length, 'Khi thanh toán 2xx thì có 1 đơn hàng mới')
              .toBe(beforeOrders.length + 1);
            expect
              .soft(
                afterOrders[0]?.total_amount,
                'Backend bắt buộc phải tự tính lại đúng tổng tiền thực của giỏ hàng, tuyệt đối không lưu số tiền gian lận từ client (FR-08 dòng 107, Q2)'
              )
              .toBe(realCartTotal);
          }

          recordObservation(testInfo, {
            apiStatus: String(postStatus),
            ordersBefore: beforeOrders.length,
            ordersAfter: afterOrders.length,
            latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
            note: `real_total=${realCartTotal},tampered_input=${tamperedValue}`,
          });
          break;
        }

        case 'repeat_checkout_second_time': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          const firstSubmit = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
          expect.soft(firstSubmit.postStatus, 'Lần thanh toán thứ 1 phải thành công 200').toBe(200);

          const ordersAfterFirst = (await api.getMyOrders(token)).body;
          expect.soft(ordersAfterFirst.length, 'Sau lần 1 phải có đúng 1 đơn hàng').toBe(1);

          // User returns to Home via SPA and opens Cart again
          await step(testInfo, 'Return Home -> open Cart after 1st checkout', async () => {
            const prodsPromise = waitApi(page, 'GET', '/api/products');
            await shop.backHomeButton.click();
            await prodsPromise;
            await shop.navbarCartLink.click();
            await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' });
          });

          const cartRowsAfterFirst = await shop.cartTableRows.count();
          // Capture /cart right after 1st checkout showing items still present before 2nd submit
          await attachEvidence(page, testInfo, tc.tc_id, 'stale-cart-before-second-checkout');

          let secondPostStatus: number | null = null;
          if (cartRowsAfterFirst > 0 && (await shop.proceedCheckoutButton.isVisible())) {
            await step(testInfo, 'Proceed to /checkout a 2nd time from stale cart items', async () => {
              await shop.proceedCheckoutButton.click();
              await shop.checkoutHeading.waitFor({ state: 'visible' });
            });
            const secondSubmit = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
            secondPostStatus = secondSubmit.postStatus;
          }

          const ordersAfterSecond = (await api.getMyOrders(token)).body;
          expect
            .soft(
              cartRowsAfterFirst,
              'Giỏ hàng sau lần thanh toán thứ 1 phải rỗng để không cho phép đi tiếp sang thanh toán lần 2 (R2)'
            )
            .toBe(0);
          expect
            .soft(
              ordersAfterSecond.length,
              'Tổng số đơn hàng không được tăng lên 2 khi thao tác lại trên giỏ hàng đã thanh toán (R2)'
            )
            .toBe(1);

          recordObservation(testInfo, {
            apiStatus: `1st=${firstSubmit.postStatus},2nd=${secondPostStatus ?? 'blocked'}`,
            ordersBefore: ordersAfterFirst.length,
            ordersAfter: ordersAfterSecond.length,
            latestOrderTotal: ordersAfterSecond[0]?.total_amount ?? 'none',
            cartStateAfter: `${cartRowsAfterFirst}_rows_after_1st`,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });
          break;
        }

        case 'boundary_single_item_cart_cleared': {
          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';
          const beforeOrders = (await api.getMyOrders(token)).body;
          const expectedTotal = sumProductsTotal(productIds);

          await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, productIds);
          await expect.soft(shop.productListItems).toHaveCount(1);

          const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
          expect.soft(postStatus, 'POST /api/checkout với LB=1 sản phẩm phải trả 200').toBe(200);
          await expect.soft(shop.successHeading).toBeVisible({ timeout: STATIC_DOM_TIMEOUT });

          const afterOrders = (await api.getMyOrders(token)).body;
          expect.soft(afterOrders.length, 'Phải tạo đúng 1 đơn hàng mới').toBe(beforeOrders.length + 1);
          expect.soft(afterOrders[0]?.status).toBe('pending');
          expect.soft(afterOrders[0]?.total_amount).toBe(expectedTotal);

          await step(testInfo, 'Return Home -> open Cart to verify LB=1 cart was cleared', async () => {
            const prodsPromise = waitApi(page, 'GET', '/api/products');
            await shop.backHomeButton.click();
            await prodsPromise;
            await shop.navbarCartLink.click();
            await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' });
          });

          await expect
            .soft(
              shop.cartEmptyHeading,
              'Sau khi thanh toán giỏ hàng biên LB=1 sản phẩm, trang /cart phải hiển thị trạng thái giỏ trống (FR-08 dòng 108)'
            )
            .toBeVisible({ timeout: STATIC_DOM_TIMEOUT });
          const remainingRows = await shop.cartTableRows.count();
          expect
            .soft(remainingRows, 'Số dòng sản phẩm còn lại trong /cart phải bằng 0')
            .toBe(0);

          recordObservation(testInfo, {
            apiStatus: String(postStatus),
            ordersBefore: beforeOrders.length,
            ordersAfter: afterOrders.length,
            latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
            cartStateAfter: `${remainingRows}_rows`,
            dialog: dialogs.last()?.message,
            finalUrl: page.url(),
          });
          await attachEvidence(page, testInfo, tc.tc_id, 'cart-not-cleared-lb1');
          break;
        }

        case 'price_changed_before_checkout': {
          const targetId = tc.inputs.product_id ?? 1;
          const updatedPrice = tc.inputs.updated_price ?? 30050000;
          const origProdRes = await api.getProductById(targetId);
          const origProd = origProdRes.body;
          const originalPrice = Number(origProd.price);

          const user = await step(testInfo, 'Register & login fresh user', async () => freshUser());
          const token = (await api.login(user.email, user.password)).body.token ?? '';

          try {
            // Step 1: User adds product #1 at original price (30,000,000) and moves to /checkout
            await openHomeAddCartAndNavigateToCheckout(page, shop, testInfo, token, [targetId]);
            await expect.soft(page).toHaveURL(routeRegex(A.route_checkout));

            // Step 2: Admin updates product #1's price in DB before User clicks confirm
            const updateRes = await api.updateProduct(targetId, {
              name: origProd.name,
              price: updatedPrice,
              description: origProd.description,
              imageUrl: origProd.imageUrl,
              category_id: origProd.category_id,
            });
            expect.soft(updateRes.status, 'Admin cập nhật giá sản phẩm trong CSDL thành công').toBe(200);

            // Capture /checkout still displaying stale 30,000,000 price right after DB price changed to 30,050,000
            await attachEvidence(page, testInfo, tc.tc_id, 'stale-client-price-before-submit');

            // Step 3: User clicks Confirm Checkout
            const { postStatus } = await submitCheckoutAndSettle(page, shop, dialogs, testInfo);
            expect.soft(postStatus, 'POST /api/checkout phải trả 200').toBe(200);

            const afterOrders = (await api.getMyOrders(token)).body;
            expect.soft(afterOrders.length, 'Phải tạo đúng 1 đơn hàng mới').toBe(1);
            expect
              .soft(
                afterOrders[0]?.total_amount,
                'Backend phải tự tính tổng tiền đơn hàng theo giá sản phẩm mới nhất trong CSDL thay vì dùng giá cũ từ client (FR-08 dòng 107, R1)'
              )
              .toBe(updatedPrice);

            recordObservation(testInfo, {
              apiStatus: String(postStatus),
              ordersBefore: 0,
              ordersAfter: afterOrders.length,
              latestOrderTotal: afterOrders[0]?.total_amount ?? 'none',
              dialog: dialogs.last()?.message,
              finalUrl: page.url(),
              note: `old_price=${originalPrice},db_new_price=${updatedPrice}`,
            });
          } finally {
            await api.updateProduct(targetId, {
              name: origProd.name,
              price: originalPrice,
              description: origProd.description,
              imageUrl: origProd.imageUrl,
              category_id: origProd.category_id,
            });
          }
          break;
        }
      }
    });
  }
});
